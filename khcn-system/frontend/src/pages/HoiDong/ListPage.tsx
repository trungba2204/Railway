import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users2 } from 'lucide-react';
import { apiClient, hoiDongService } from '@/services/api';
import {
  PageHeader,
  StatusBadge,
  EmptyState,
  ErrorState,
  Table,
  Button,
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
          <Button onClick={() => navigate('/hoi-dong/create')}>
            <Plus size={15} />
            Tạo hội đồng
          </Button>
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

      {isError ? (
        <ErrorState />
      ) : (
        <Table
          columns={[
            {
              key: 'loai',
              header: 'Loại hội đồng',
              render: (item: HoiDongListItem) => loaiMap.get(item.loaiHoiDongId) || `Hội đồng #${item.id}`,
            },
            { key: 'chuyenNganh', header: 'Chuyên ngành', render: (item: HoiDongListItem) => item.chuyenNganh || '—' },
            { key: 'nam', header: 'Năm', render: (item: HoiDongListItem) => item.nam || '—' },
            { key: 'thanhVien', header: 'Thành viên', render: (item: HoiDongListItem) => item.soThanhVien },
            {
              key: 'status',
              header: 'Trạng thái',
              render: (item: HoiDongListItem) => {
                const meta = statusMeta[item.trangThai] ?? { label: item.trangThai, tone: 'neutral' as BadgeTone };
                return <StatusBadge label={meta.label} tone={meta.tone} />;
              },
            },
          ]}
          rows={items}
          rowKey={(item) => item.id}
          onRowClick={(item) => navigate(`/hoi-dong/${item.id}`)}
          page={1}
          pageSize={Math.max(items.length, 1)}
          totalCount={items.length}
          onPageChange={() => {}}
          loading={isLoading}
          empty={
            <EmptyState
              icon={Users2}
              title="Chưa có hội đồng nào"
              description="Không tìm thấy hội đồng phù hợp với bộ lọc hiện tại."
              action={
                <Button size="sm" onClick={() => navigate('/hoi-dong/create')}>
                  <Plus size={14} />
                  Tạo hội đồng mới
                </Button>
              }
            />
          }
        />
      )}
    </div>
  );
}
