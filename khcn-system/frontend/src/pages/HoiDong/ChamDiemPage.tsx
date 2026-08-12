import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { apiClient, phieuChamDiemService, getErrorMessage } from '@/services/api';
import { BackLink, PageHeader, LoadingState, ErrorState, EmptyState } from '@/components/ui';
import { Users2 } from 'lucide-react';

interface ThanhVien {
  id: number;
  caNhanId: number;
  vaiTroId: number;
  vangMat: boolean;
  caNhanHoTen: string;
  vaiTroTen: string;
}

interface HoiDongDetail {
  id: number;
  trangThai: string;
  thanhVien: ThanhVien[];
}

interface PhieuChamDiem {
  id: number;
  hoiDongId: number;
  caNhanId: number;
  diemNoiDung?: number;
  diemNangLuc?: number;
  tongDiem: number;
  caNhanHoTen: string;
}

export function ChamDiemPage() {
  const { id } = useParams<{ id: string }>();

  const [editingCaNhanId, setEditingCaNhanId] = useState<number | null>(null);
  const [diemNoiDung, setDiemNoiDung] = useState<string>('');
  const [diemNangLuc, setDiemNangLuc] = useState<string>('');
  const [tongDiem, setTongDiem] = useState<string>('');
  const [formError, setFormError] = useState('');

  const { data: hoiDong, isLoading: loadingHoiDong, error } = useQuery<HoiDongDetail>({
    queryKey: ['hoi-dong', id],
    queryFn: async () => {
      const res = await apiClient.get(`/hoidong/${id}`);
      return res.data;
    },
  });

  const {
    data: phieuList = [],
    isLoading: loadingPhieu,
    refetch,
  } = useQuery<PhieuChamDiem[]>({
    queryKey: ['phieu-cham-diem', id],
    queryFn: async () => {
      const res = await phieuChamDiemService.getByHoiDong(Number(id));
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (caNhanId: number) => {
      await phieuChamDiemService.create({
        hoiDongId: Number(id),
        caNhanId,
        diemNoiDung: diemNoiDung ? Number(diemNoiDung) : undefined,
        diemNangLuc: diemNangLuc ? Number(diemNangLuc) : undefined,
        tongDiem: tongDiem ? Number(tongDiem) : 0,
      });
    },
    onSuccess: () => {
      resetForm();
      refetch();
    },
    onError: (err) => {
      setFormError(getErrorMessage(err, 'Lỗi lưu phiếu chấm điểm'));
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (phieuId: number) => {
      await phieuChamDiemService.update(phieuId, {
        diemNoiDung: diemNoiDung ? Number(diemNoiDung) : undefined,
        diemNangLuc: diemNangLuc ? Number(diemNangLuc) : undefined,
        tongDiem: tongDiem ? Number(tongDiem) : 0,
      });
    },
    onSuccess: () => {
      resetForm();
      refetch();
    },
    onError: () => {
      setFormError('Lỗi cập nhật phiếu chấm điểm');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (phieuId: number) => {
      await phieuChamDiemService.delete(phieuId);
    },
    onSuccess: () => {
      refetch();
    },
  });

  const resetForm = () => {
    setEditingCaNhanId(null);
    setDiemNoiDung('');
    setDiemNangLuc('');
    setTongDiem('');
    setFormError('');
  };

  const startEdit = (caNhanId: number, existing?: PhieuChamDiem) => {
    setEditingCaNhanId(caNhanId);
    setDiemNoiDung(existing?.diemNoiDung != null ? String(existing.diemNoiDung) : '');
    setDiemNangLuc(existing?.diemNangLuc != null ? String(existing.diemNangLuc) : '');
    setTongDiem(existing?.tongDiem != null ? String(existing.tongDiem) : '');
    setFormError('');
  };

  const handleAutoSum = () => {
    const a = parseFloat(diemNoiDung) || 0;
    const b = parseFloat(diemNangLuc) || 0;
    setTongDiem(String(a + b));
  };

  const handleSave = (caNhanId: number, existing?: PhieuChamDiem) => {
    setFormError('');
    if (!tongDiem) {
      setFormError('Vui lòng nhập tổng điểm');
      return;
    }
    if (existing) {
      updateMutation.mutate(existing.id);
    } else {
      createMutation.mutate(caNhanId);
    }
  };

  if (loadingHoiDong || loadingPhieu)
    return (
      <div className="mx-auto max-w-5xl px-8 py-8">
        <LoadingState />
      </div>
    );
  if (error || !hoiDong)
    return (
      <div className="mx-auto max-w-5xl px-8 py-8">
        <ErrorState message="Không thể tải thông tin hội đồng." />
      </div>
    );

  const phieuByCaNhan = new Map(phieuList.map((p) => [p.caNhanId, p]));
  const scoredList = phieuList.filter((p) => p.tongDiem != null);
  const averageScore =
    scoredList.length > 0
      ? (scoredList.reduce((sum, p) => sum + Number(p.tongDiem), 0) / scoredList.length).toFixed(2)
      : null;

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <BackLink to={`/hoi-dong/${id}`} label="Chi tiết hội đồng" />
      <PageHeader
        title="Chấm điểm hội đồng"
        description={`Đã chấm ${phieuList.length}/${hoiDong.thanhVien.length} thành viên`}
        action={
          averageScore && (
            <div className="rounded border border-success-light bg-success-light px-4 py-2 text-center">
              <p className="text-caption font-medium text-success">Điểm trung bình</p>
              <p className="text-h1 text-success">{averageScore}</p>
            </div>
          )
        }
      />

      <div className="card overflow-hidden">
        {hoiDong.thanhVien.length === 0 ? (
          <EmptyState icon={Users2} title="Hội đồng chưa có thành viên nào" />
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="px-5 py-3 text-label text-text-muted">Họ tên</th>
                <th className="px-5 py-3 text-label text-text-muted">Vai trò</th>
                <th className="px-5 py-3 text-label text-text-muted">Điểm nội dung</th>
                <th className="px-5 py-3 text-label text-text-muted">Điểm năng lực</th>
                <th className="px-5 py-3 text-label text-text-muted">Tổng điểm</th>
                <th className="px-5 py-3 text-label text-text-muted">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {hoiDong.thanhVien.map((tv) => {
                const existing = phieuByCaNhan.get(tv.caNhanId);
                const isEditing = editingCaNhanId === tv.caNhanId;

                return (
                  <tr key={tv.id} className="border-b border-border align-top last:border-0">
                    <td className="px-5 py-3.5 text-body text-text-primary">{tv.caNhanHoTen}</td>
                    <td className="px-5 py-3.5 text-body-sm text-text-secondary">{tv.vaiTroTen}</td>

                    {isEditing ? (
                      <>
                        <td className="px-5 py-3.5">
                          <input
                            type="number"
                            step="0.1"
                            value={diemNoiDung}
                            onChange={(e) => setDiemNoiDung(e.target.value)}
                            onBlur={handleAutoSum}
                            className="input w-20 py-1.5"
                          />
                        </td>
                        <td className="px-5 py-3.5">
                          <input
                            type="number"
                            step="0.1"
                            value={diemNangLuc}
                            onChange={(e) => setDiemNangLuc(e.target.value)}
                            onBlur={handleAutoSum}
                            className="input w-20 py-1.5"
                          />
                        </td>
                        <td className="px-5 py-3.5">
                          <input
                            type="number"
                            step="0.1"
                            value={tongDiem}
                            onChange={(e) => setTongDiem(e.target.value)}
                            className="input w-20 py-1.5 font-semibold"
                          />
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-col gap-1.5">
                            {formError && <span className="text-caption text-danger">{formError}</span>}
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleSave(tv.caNhanId, existing)}
                                disabled={createMutation.isPending || updateMutation.isPending}
                                className="btn-primary btn-sm"
                              >
                                Lưu
                              </button>
                              <button onClick={resetForm} className="btn-secondary btn-sm">
                                Hủy
                              </button>
                            </div>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-5 py-3.5 text-body-sm text-text-secondary">
                          {existing?.diemNoiDung ?? '—'}
                        </td>
                        <td className="px-5 py-3.5 text-body-sm text-text-secondary">
                          {existing?.diemNangLuc ?? '—'}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-text-primary">
                          {existing ? (
                            existing.tongDiem
                          ) : (
                            <span className="font-normal text-text-muted">Chưa chấm</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex gap-3">
                            <button
                              onClick={() => startEdit(tv.caNhanId, existing)}
                              className="text-body-sm font-medium text-primary hover:underline"
                            >
                              {existing ? 'Sửa' : 'Chấm điểm'}
                            </button>
                            {existing && (
                              <button
                                onClick={() => deleteMutation.mutate(existing.id)}
                                disabled={deleteMutation.isPending}
                                className="text-body-sm font-medium text-danger hover:underline"
                              >
                                Xóa
                              </button>
                            )}
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
