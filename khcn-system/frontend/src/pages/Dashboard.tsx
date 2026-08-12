import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ClipboardList,
  Loader2,
  CheckCircle2,
  Users2,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { apiClient, hoiDongService } from '@/services/api';
import { PageHeader } from '@/components/ui';

interface KpiCard {
  label: string;
  value: number;
  icon: typeof ClipboardList;
}

interface NhiemVuSummary {
  trangThai: string;
}

export function Dashboard() {
  const navigate = useNavigate();

  const { data: nhiemVuList = [] } = useQuery<NhiemVuSummary[]>({
    queryKey: ['dashboard-nhiem-vu'],
    queryFn: async () => {
      const res = await apiClient.get('/nhiem-vu');
      return res.data || [];
    },
  });

  const { data: hoiDongList = [] } = useQuery<unknown[]>({
    queryKey: ['dashboard-hoi-dong'],
    queryFn: async () => {
      const res = await hoiDongService.getAll();
      return res.data || [];
    },
  });

  const cards: KpiCard[] = [
    {
      label: 'Tổng nhiệm vụ',
      value: nhiemVuList.length,
      icon: ClipboardList,
    },
    {
      label: 'Đang thực hiện',
      value: nhiemVuList.filter((n) => n.trangThai === 'DANG_THUC_HIEN').length,
      icon: Loader2,
    },
    {
      label: 'Đã hoàn thành',
      value: nhiemVuList.filter((n) => n.trangThai === 'HOAN_THANH').length,
      icon: CheckCircle2,
    },
    {
      label: 'Hội đồng khoa học',
      value: hoiDongList.length,
      icon: Users2,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader
        title="Trang chủ"
        description="Tổng quan hoạt động quản lý nhiệm vụ khoa học và công nghệ"
      />

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card p-5">
            <div className="flex items-center justify-between">
              <p className="text-label text-text-muted">{card.label}</p>
              <card.icon size={16} strokeWidth={2} className="text-text-muted" />
            </div>
            <p className="mt-2 text-display text-text-primary">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="text-h2 text-text-primary">Thao tác nhanh</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            onClick={() => navigate('/nhiem-vu')}
            className="flex items-center justify-between rounded border border-border px-4 py-3 text-left text-body-sm font-medium text-text-primary transition-colors hover:border-primary hover:bg-primary-light hover:text-primary"
          >
            Danh sách nhiệm vụ
            <ArrowRight size={15} />
          </button>
          <button
            onClick={() => navigate('/nhiem-vu/create')}
            className="flex items-center justify-between rounded border border-border px-4 py-3 text-left text-body-sm font-medium text-text-primary transition-colors hover:border-primary hover:bg-primary-light hover:text-primary"
          >
            Tạo nhiệm vụ mới
            <Plus size={15} />
          </button>
          <button
            onClick={() => navigate('/hoi-dong')}
            className="flex items-center justify-between rounded border border-border px-4 py-3 text-left text-body-sm font-medium text-text-primary transition-colors hover:border-primary hover:bg-primary-light hover:text-primary"
          >
            Quản lý hội đồng
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
