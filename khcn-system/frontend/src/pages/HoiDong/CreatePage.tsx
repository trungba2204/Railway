import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { hoiDongService, getErrorMessage } from '@/services/api';
import { BackLink, PageHeader, SectionCard } from '@/components/ui';

interface LoaiHoiDongOption {
  id: number;
  ma: string;
  ten: string;
  soLuongToiThieu: number;
  soLuongToiDa: number;
}

export function HoiDongCreatePage() {
  const navigate = useNavigate();
  const [loaiHoiDongId, setLoaiHoiDongId] = useState<number | ''>('');
  const [chuyenNganh, setChuyenNganh] = useState('');
  const [nam, setNam] = useState<number>(new Date().getFullYear());
  const [nhiemVuId, setNhiemVuId] = useState<string>('');
  const [error, setError] = useState('');

  const { data: loaiOptions = [] } = useQuery<LoaiHoiDongOption[]>({
    queryKey: ['loai-hoi-dong'],
    queryFn: async () => {
      const res = await hoiDongService.getLoaiList();
      return res.data;
    },
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await hoiDongService.create({
        loaiHoiDongId: Number(loaiHoiDongId),
        nhiemVuId: nhiemVuId ? Number(nhiemVuId) : undefined,
        chuyenNganh: chuyenNganh || undefined,
        nam,
      });
      return res.data;
    },
    onSuccess: (data) => {
      navigate(`/hoi-dong/${data.id}`);
    },
    onError: (err) => {
      setError(getErrorMessage(err, 'Lỗi tạo hội đồng'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!loaiHoiDongId) {
      setError('Vui lòng chọn loại hội đồng');
      return;
    }

    mutation.mutate();
  };

  const selectedLoai = loaiOptions.find((l) => l.id === loaiHoiDongId);

  return (
    <div className="mx-auto max-w-2xl px-8 py-8">
      <BackLink to="/hoi-dong" label="Danh sách hội đồng" />
      <PageHeader title="Tạo hội đồng mới" description="Thành lập hội đồng chấm điểm, nghiệm thu hoặc tư vấn" />

      <SectionCard>
        {error && (
          <div className="mb-5 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label">
              Loại hội đồng <span className="text-danger">*</span>
            </label>
            <select
              value={loaiHoiDongId}
              onChange={(e) => setLoaiHoiDongId(e.target.value ? Number(e.target.value) : '')}
              className="input"
            >
              <option value="">-- Chọn loại hội đồng --</option>
              {loaiOptions.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.ten}
                </option>
              ))}
            </select>
            {selectedLoai && (
              <p className="mt-1.5 text-caption text-text-muted">
                Số lượng thành viên: {selectedLoai.soLuongToiThieu} - {selectedLoai.soLuongToiDa} người
              </p>
            )}
          </div>

          <div>
            <label className="label">Mã nhiệm vụ liên quan (tùy chọn)</label>
            <input
              type="number"
              value={nhiemVuId}
              onChange={(e) => setNhiemVuId(e.target.value)}
              placeholder="ID nhiệm vụ (nếu có)"
              className="input"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="label">Chuyên ngành</label>
              <input
                type="text"
                value={chuyenNganh}
                onChange={(e) => setChuyenNganh(e.target.value)}
                placeholder="VD: Công nghệ thông tin"
                className="input"
              />
            </div>

            <div>
              <label className="label">Năm</label>
              <input
                type="number"
                value={nam}
                onChange={(e) => setNam(Number(e.target.value))}
                className="input"
              />
            </div>
          </div>

          <div className="flex gap-3 border-t border-border pt-5">
            <button type="submit" disabled={mutation.isPending} className="btn-primary btn-md">
              {mutation.isPending ? 'Đang tạo...' : 'Tạo hội đồng'}
            </button>
            <button type="button" onClick={() => navigate('/hoi-dong')} className="btn-secondary btn-md">
              Hủy
            </button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}
