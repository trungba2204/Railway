import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { ClipboardCheck, UserPlus, AlertCircle, Users2 } from 'lucide-react';
import { apiClient, hoiDongService, caNhanService, getErrorMessage } from '@/services/api';
import { FileAttachments } from '@/components/FileAttachments';
import { AuditHistory } from '@/components/AuditHistory';
import {
  BackLink,
  PageHeader,
  StatusBadge,
  LoadingState,
  ErrorState,
  EmptyState,
  SectionCard,
  Field,
  FieldGrid,
} from '@/components/ui';
import type { BadgeTone } from '@/components/ui';

interface ThanhVien {
  id: number;
  caNhanId: number;
  vaiTroId: number;
  vangMat: boolean;
  lyDoVangMat?: string;
  caNhanHoTen: string;
  vaiTroTen: string;
}

interface CaNhanOption {
  id: number;
  hoTen: string;
  email?: string;
  hocHam?: string;
  hocVi?: string;
}

interface VaiTroOption {
  id: number;
  ma: string;
  ten: string;
}

interface LoaiHoiDongOption {
  id: number;
  ma: string;
  ten: string;
}

interface HoiDongDetail {
  id: number;
  loaiHoiDongId: number;
  nhiemVuId?: number;
  chuyenNganh?: string;
  nam?: number;
  trangThai: string;
  ketLuan?: string;
  thanhVien: ThanhVien[];
  createdAt: string;
  updatedAt: string;
}

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  DA_THANH_LAP: { label: 'Đã thành lập', tone: 'info' },
  DA_HOP: { label: 'Đã họp', tone: 'success' },
  HOAN_THANH: { label: 'Hoàn thành', tone: 'neutral' },
};

export function HoiDongDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [ketLuan, setKetLuan] = useState<string>('');
  const [showConclude, setShowConclude] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [searchHoTen, setSearchHoTen] = useState('');
  const [selectedCaNhanId, setSelectedCaNhanId] = useState<number | ''>('');
  const [selectedVaiTroId, setSelectedVaiTroId] = useState<number | ''>('');
  const [addMemberError, setAddMemberError] = useState('');

  const { data: hoiDong, isLoading, error, refetch } = useQuery<HoiDongDetail>({
    queryKey: ['hoi-dong', id],
    queryFn: async () => {
      const res = await apiClient.get(`/hoidong/${id}`);
      return res.data;
    },
  });

  const { data: loaiOptions = [] } = useQuery<LoaiHoiDongOption[]>({
    queryKey: ['loai-hoi-dong'],
    queryFn: async () => {
      const res = await hoiDongService.getLoaiList();
      return res.data;
    },
  });

  const concludeMutation = useMutation({
    mutationFn: async () => {
      await apiClient.put(`/hoidong/${id}/conclude`, {
        ketLuan,
      });
    },
    onSuccess: () => {
      setKetLuan('');
      setShowConclude(false);
      refetch();
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: async (memberId: number) => {
      await apiClient.delete(`/hoidong/${id}/remove-member/${memberId}`);
    },
    onSuccess: () => {
      refetch();
    },
  });

  const { data: caNhanOptions = [] } = useQuery<CaNhanOption[]>({
    queryKey: ['ca-nhan', searchHoTen],
    queryFn: async () => {
      const res = await caNhanService.getAll(searchHoTen || undefined);
      return res.data;
    },
    enabled: showAddMember,
  });

  const { data: vaiTroOptions = [] } = useQuery<VaiTroOption[]>({
    queryKey: ['vai-tro-hoi-dong'],
    queryFn: async () => {
      const res = await hoiDongService.getVaiTroList();
      return res.data;
    },
    enabled: showAddMember,
  });

  const addMemberMutation = useMutation({
    mutationFn: async () => {
      await hoiDongService.addMember(Number(id), {
        caNhanId: selectedCaNhanId,
        vaiTroId: selectedVaiTroId,
      });
    },
    onSuccess: () => {
      setShowAddMember(false);
      setSelectedCaNhanId('');
      setSelectedVaiTroId('');
      setSearchHoTen('');
      setAddMemberError('');
      refetch();
    },
    onError: (err) => {
      setAddMemberError(getErrorMessage(err, 'Lỗi thêm thành viên'));
    },
  });

  const handleAddMember = () => {
    setAddMemberError('');
    if (!selectedCaNhanId || !selectedVaiTroId) {
      setAddMemberError('Vui lòng chọn cá nhân và vai trò');
      return;
    }
    addMemberMutation.mutate();
  };

  if (isLoading)
    return (
      <div className="mx-auto max-w-4xl px-8 py-8">
        <LoadingState />
      </div>
    );
  if (error)
    return (
      <div className="mx-auto max-w-4xl px-8 py-8">
        <ErrorState message="Không thể tải thông tin hội đồng." />
      </div>
    );
  if (!hoiDong) return null;

  const meta = statusMeta[hoiDong.trangThai] ?? { label: hoiDong.trangThai, tone: 'neutral' as BadgeTone };
  const loaiTen = loaiOptions.find((l) => l.id === hoiDong.loaiHoiDongId)?.ten;

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <BackLink to="/hoi-dong" label="Danh sách hội đồng" />
      <PageHeader
        title={loaiTen || `Hội đồng #${hoiDong.id}`}
        description={hoiDong.chuyenNganh ? `Chuyên ngành: ${hoiDong.chuyenNganh}` : `Mã hội đồng #${hoiDong.id}`}
        action={<StatusBadge label={meta.label} tone={meta.tone} />}
      />

      <div className="space-y-5">
        <SectionCard
          title="Thông tin chung"
          action={
            hoiDong.trangThai === 'DA_THANH_LAP' && (
              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/hoi-dong/${id}/cham-diem`)}
                  className="btn-secondary btn-sm"
                >
                  <ClipboardCheck size={14} />
                  Chấm điểm
                </button>
                <button onClick={() => setShowConclude(true)} className="btn-primary btn-sm">
                  Kết thúc hội đồng
                </button>
              </div>
            )
          }
        >
          <FieldGrid>
            <Field label="Chuyên ngành">{hoiDong.chuyenNganh || '—'}</Field>
            <Field label="Năm">{hoiDong.nam || '—'}</Field>
            {hoiDong.ketLuan && (
              <Field label="Kết luận" span={2}>
                <p className="rounded border border-warning-light bg-warning-light px-3 py-2 text-body-sm">
                  {hoiDong.ketLuan}
                </p>
              </Field>
            )}
          </FieldGrid>

          {showConclude && (
            <div className="mt-5 rounded border border-primary-light bg-primary-light p-4">
              <p className="mb-2 text-h3 text-text-primary">Kết thúc hội đồng</p>
              <textarea
                value={ketLuan}
                onChange={(e) => setKetLuan(e.target.value)}
                placeholder="Nhập kết luận của hội đồng..."
                className="input mb-3"
                rows={4}
              />
              <div className="flex gap-2">
                <button
                  onClick={() => concludeMutation.mutate()}
                  disabled={concludeMutation.isPending}
                  className="btn-primary btn-sm"
                >
                  {concludeMutation.isPending ? 'Đang xử lý...' : 'Xác nhận'}
                </button>
                <button
                  onClick={() => {
                    setShowConclude(false);
                    setKetLuan('');
                  }}
                  className="btn-secondary btn-sm"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title={`Thành viên hội đồng (${hoiDong.thanhVien.length})`}
          action={
            hoiDong.trangThai === 'DA_THANH_LAP' && (
              <button onClick={() => setShowAddMember(true)} className="btn-secondary btn-sm">
                <UserPlus size={14} />
                Thêm thành viên
              </button>
            )
          }
        >
          {showAddMember && (
            <div className="mb-5 rounded border border-primary-light bg-primary-light p-4">
              <p className="mb-3 text-h3 text-text-primary">Thêm thành viên hội đồng</p>

              {addMemberError && (
                <div className="mb-3 flex items-start gap-2 rounded border border-danger-light bg-surface px-3 py-2 text-body-sm text-danger">
                  <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
                  {addMemberError}
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="label">Tìm cá nhân</label>
                  <input
                    type="text"
                    value={searchHoTen}
                    onChange={(e) => setSearchHoTen(e.target.value)}
                    placeholder="Nhập họ tên..."
                    className="input mb-2"
                  />
                  <select
                    value={selectedCaNhanId}
                    onChange={(e) => setSelectedCaNhanId(e.target.value ? Number(e.target.value) : '')}
                    className="input"
                  >
                    <option value="">-- Chọn cá nhân --</option>
                    {caNhanOptions.map((cn) => (
                      <option key={cn.id} value={cn.id}>
                        {cn.hoTen}
                        {cn.hocVi ? ` (${cn.hocVi})` : ''}
                        {cn.email ? ` - ${cn.email}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">Vai trò</label>
                  <select
                    value={selectedVaiTroId}
                    onChange={(e) => setSelectedVaiTroId(e.target.value ? Number(e.target.value) : '')}
                    className="input"
                  >
                    <option value="">-- Chọn vai trò --</option>
                    {vaiTroOptions.map((vt) => (
                      <option key={vt.id} value={vt.id}>
                        {vt.ten}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleAddMember}
                    disabled={addMemberMutation.isPending}
                    className="btn-primary btn-sm"
                  >
                    {addMemberMutation.isPending ? 'Đang thêm...' : 'Thêm thành viên'}
                  </button>
                  <button
                    onClick={() => {
                      setShowAddMember(false);
                      setSelectedCaNhanId('');
                      setSelectedVaiTroId('');
                      setSearchHoTen('');
                      setAddMemberError('');
                    }}
                    className="btn-secondary btn-sm"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            </div>
          )}

          {hoiDong.thanhVien.length === 0 ? (
            <EmptyState icon={Users2} title="Chưa có thành viên nào" />
          ) : (
            <div className="-mx-6 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-6 py-2.5 text-label text-text-muted">Họ tên</th>
                    <th className="px-6 py-2.5 text-label text-text-muted">Vai trò</th>
                    <th className="px-6 py-2.5 text-label text-text-muted">Vắng mặt</th>
                    <th className="px-6 py-2.5 text-label text-text-muted">Lý do</th>
                    <th className="px-6 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {hoiDong.thanhVien.map((tv) => (
                    <tr key={tv.id} className="border-b border-border last:border-0">
                      <td className="px-6 py-3 text-body text-text-primary">{tv.caNhanHoTen}</td>
                      <td className="px-6 py-3 text-body-sm text-text-secondary">{tv.vaiTroTen}</td>
                      <td className="px-6 py-3">
                        {tv.vangMat ? (
                          <StatusBadge label="Vắng mặt" tone="warning" />
                        ) : (
                          <span className="text-body-sm text-text-muted">—</span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-body-sm text-text-secondary">
                        {tv.lyDoVangMat || '—'}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <button
                          onClick={() => removeMemberMutation.mutate(tv.id)}
                          disabled={removeMemberMutation.isPending}
                          className="text-body-sm font-medium text-danger hover:underline"
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

        <FileAttachments entityType="HoiDong" entityId={Number(id)} />
        <AuditHistory entityType="HoiDong" entityId={Number(id)} />
      </div>
    </div>
  );
}
