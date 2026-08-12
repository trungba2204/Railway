import { useParams, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { baoCaoService, getErrorMessage } from '@/services/api';
import { BackLink, PageHeader, SectionCard } from '@/components/ui';

const loaiBaoCaoOptions = [
  { value: 'BAO_CAO_THUONG_KY', label: 'Báo cáo định kỳ' },
  { value: 'BAO_CAO_TIEN_DO', label: 'Báo cáo tiến độ' },
  { value: 'BAO_CAO_KET_QUA', label: 'Báo cáo kết quả' },
  { value: 'BAO_CAO_DOT_XUAT', label: 'Báo cáo đột xuất' },
];

export function BaoCaoCreatePage() {
  const { nhiemVuId } = useParams<{ nhiemVuId: string }>();
  const navigate = useNavigate();

  const [tieuDe, setTieuDe] = useState('');
  const [loaiBaoCao, setLoaiBaoCao] = useState('BAO_CAO_THUONG_KY');
  const [kyBaoCao, setKyBaoCao] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await baoCaoService.create({
        nhiemVuId: Number(nhiemVuId),
        loaiBaoCao,
        tieuDe: tieuDe || undefined,
        kyBaoCao: kyBaoCao || undefined,
        noiDung: noiDung || undefined,
      });
      return res.data;
    },
    onSuccess: (data) => {
      navigate(`/bao-cao/${data.id}`);
    },
    onError: (err) => {
      setError(getErrorMessage(err, 'Lỗi tạo báo cáo'));
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!tieuDe) {
      setError('Vui lòng nhập tiêu đề báo cáo');
      return;
    }

    mutation.mutate();
  };

  return (
    <div className="mx-auto max-w-2xl px-8 py-8">
      <BackLink to={`/nhiem-vu/${nhiemVuId}/bao-cao`} label="Danh sách báo cáo" />
      <PageHeader title="Tạo báo cáo mới" description="Lập báo cáo cho nhiệm vụ khoa học và công nghệ" />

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
              Tiêu đề <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              value={tieuDe}
              onChange={(e) => setTieuDe(e.target.value)}
              placeholder="Tiêu đề báo cáo"
              className="input"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="label">Loại báo cáo</label>
              <select
                value={loaiBaoCao}
                onChange={(e) => setLoaiBaoCao(e.target.value)}
                className="input"
              >
                {loaiBaoCaoOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Kỳ báo cáo</label>
              <input
                type="date"
                value={kyBaoCao}
                onChange={(e) => setKyBaoCao(e.target.value)}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="label">Nội dung</label>
            <textarea
              value={noiDung}
              onChange={(e) => setNoiDung(e.target.value)}
              placeholder="Nội dung báo cáo..."
              className="input"
              rows={8}
            />
          </div>

          <div className="flex gap-3 border-t border-border pt-5">
            <button type="submit" disabled={mutation.isPending} className="btn-primary btn-md">
              {mutation.isPending ? 'Đang tạo...' : 'Tạo báo cáo'}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/nhiem-vu/${nhiemVuId}/bao-cao`)}
              className="btn-secondary btn-md"
            >
              Hủy
            </button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}
