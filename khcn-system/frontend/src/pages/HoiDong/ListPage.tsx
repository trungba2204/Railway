import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users2 } from 'lucide-react';
import { apiClient, hoiDongService } from '@/services/api';
import {
  PageHeader,
  StatusBadge,
  EmptyState,
  LoadingState,
  ErrorState,
} from '@/components/ui';
import type { BadgeTone } from '@/components/ui';

interface HoiDongListItem {
  id: number;
  loaiHoiDongId: number;
  nhiemVuId?: number;
  chuyenNganh?: string;
  nam?: number;
  trangThai: string;
  soThanhVien: number;
  createdAt: string;
}

interface LoaiHoiDongOption {
  id: number;
  ma: string;
  ten: string;
}

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  DA_THANH_LAP: { label: 'Đã thành lập', tone: 'info' },
  DA_HOP: { label: 'Đã họp', tone: 'success' },
  HOAN_THANH: { label: 'Hoàn thành', tone: 'neutral' },
};

export function HoiDongListPage() {
  const navigate = useNavigate();
  const [loaiHoiDongId, setLoaiHoiDongId] = useState<string>('');
  const [nam, setNam] = useState<string>('');

  const { data: items = [], isLoading, isError } = useQuery<HoiDongListItem[]>({
    queryKey: ['hoi-dong', loaiHoiDongId, nam],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (loaiHoiDongId) params.append('loaiHoiDongId', loaiHoiDongId);
      if (nam) params.append('nam', nam);

      const res = await apiClient.get(`/hoidong?${params.toString()}`);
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

  const loaiMap = new Map(loaiOptions.map((l) => [l.id, l.ten]));

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader
        title="Hội đồng khoa học"
        description="Quản lý hội đồng chấm điểm, nghiệm thu và tư vấn nhiệm vụ KHCN"
        action={
          <button onClick={() => navigate('/hoi-dong/create')} className="btn-primary btn-md">
            <Plus size={15} />
            Tạo hội đồng
          </button>
        }
      />

      <div className="card mb-4 p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Loại hội đồng</label>
            <select
              value={loaiHoiDongId}
              onChange={(e) => setLoaiHoiDongId(e.target.value)}
              className="input"
            >
              <option value="">Tất cả loại</option>
              {loaiOptions.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.ten}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Năm</label>
            <select value={nam} onChange={(e) => setNam(e.target.value)} className="input">
              <option value="">Tất cả năm</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <LoadingState />
        ) : isError ? (
          <ErrorState />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Users2}
            title="Chưa có hội đồng nào"
            description="Không tìm thấy hội đồng phù hợp với bộ lọc hiện tại."
            action={
              <button onClick={() => navigate('/hoi-dong/create')} className="btn-primary btn-sm">
                <Plus size={14} />
                Tạo hội đồng mới
              </button>
            }
          />
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border">
                <th className="px-5 py-3 text-label text-text-muted">Loại hội đồng</th>
                <th className="px-5 py-3 text-label text-text-muted">Chuyên ngành</th>
                <th className="px-5 py-3 text-label text-text-muted">Năm</th>
                <th className="px-5 py-3 text-label text-text-muted">Thành viên</th>
                <th className="px-5 py-3 text-label text-text-muted">Trạng thái</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const meta = statusMeta[item.trangThai] ?? { label: item.trangThai, tone: 'neutral' as BadgeTone };
                return (
                  <tr
                    key={item.id}
                    onClick={() => navigate(`/hoi-dong/${item.id}`)}
                    className="cursor-pointer border-b border-border last:border-0 hover:bg-background"
                  >
                    <td className="px-5 py-3.5 text-body text-text-primary">
                      {loaiMap.get(item.loaiHoiDongId) || `Hội đồng #${item.id}`}
                    </td>
                    <td className="px-5 py-3.5 text-body-sm text-text-secondary">
                      {item.chuyenNganh || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-body-sm text-text-secondary">{item.nam || '—'}</td>
                    <td className="px-5 py-3.5 text-body-sm text-text-secondary">{item.soThanhVien}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="text-body-sm font-medium text-primary">Xem chi tiết</span>
                    </td>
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
