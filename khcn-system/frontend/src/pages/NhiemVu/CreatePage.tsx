import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { apiClient, getErrorMessage } from '@/services/api';
import { BackLink, PageHeader, SectionCard } from '@/components/ui';

export function NhiemVuCreatePage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    maNhiemVu: '',
    tenNhiemVu: '',
    namKeHoach: new Date().getFullYear(),
    loaiNhiemVuId: 1,
    linhVucId: 1,
  });
  const [error, setError] = useState<string>('');

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post('/nhiem-vu', {
        ...formData,
        maNhiemVu: formData.maNhiemVu || undefined,
      });
      return res.data;
    },
    onSuccess: (data) => {
      navigate(`/nhiem-vu/${data.id || '1'}`);
    },
    onError: (err) => {
      setError(getErrorMessage(err, 'Lỗi tạo nhiệm vụ'));
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name.includes('Id') || name === 'namKeHoach' ? Number(value) : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.tenNhiemVu) {
      setError('Vui lòng điền tên nhiệm vụ');
      return;
    }

    mutation.mutate();
  };

  return (
    <div className="mx-auto max-w-2xl px-8 py-8">
      <BackLink to="/nhiem-vu" label="Danh sách nhiệm vụ" />
      <PageHeader title="Tạo nhiệm vụ mới" description="Khởi tạo một nhiệm vụ khoa học và công nghệ mới" />

      <SectionCard>
        {error && (
          <div className="mb-5 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label">Mã nhiệm vụ</label>
            <input
              type="text"
              name="maNhiemVu"
              value={formData.maNhiemVu}
              onChange={handleChange}
              placeholder="VD: NV-2026-001 (để trống nếu chưa có)"
              className="input"
            />
          </div>

          <div>
            <label className="label">
              Tên nhiệm vụ <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              name="tenNhiemVu"
              value={formData.tenNhiemVu}
              onChange={handleChange}
              placeholder="Tên nhiệm vụ khoa học công nghệ"
              className="input"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label className="label">Năm thực hiện</label>
              <input
                type="number"
                name="namKeHoach"
                value={formData.namKeHoach}
                onChange={handleChange}
                className="input"
              />
            </div>

            <div>
              <label className="label">Loại nhiệm vụ</label>
              <select
                name="loaiNhiemVuId"
                value={formData.loaiNhiemVuId}
                onChange={handleChange}
                className="input"
              >
                <option value="1">Loại 1</option>
                <option value="2">Loại 2</option>
                <option value="3">Loại 3</option>
              </select>
            </div>

            <div>
              <label className="label">Lĩnh vực</label>
              <select
                name="linhVucId"
                value={formData.linhVucId}
                onChange={handleChange}
                className="input"
              >
                <option value="1">Lĩnh vực 1</option>
                <option value="2">Lĩnh vực 2</option>
                <option value="3">Lĩnh vực 3</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 border-t border-border pt-5">
            <button type="submit" disabled={mutation.isPending} className="btn-primary btn-md">
              {mutation.isPending ? 'Đang tạo...' : 'Tạo nhiệm vụ'}
            </button>
            <button type="button" onClick={() => navigate('/nhiem-vu')} className="btn-secondary btn-md">
              Hủy
            </button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}
