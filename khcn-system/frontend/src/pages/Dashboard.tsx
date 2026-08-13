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
    { label: 'Tổng nhiệm vụ', value: nhiemVuList.length, icon: ClipboardList },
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
    { label: 'Hội đồng khoa học', value: hoiDongList.length, icon: Users2 },
  ];

  const quickActions = [
    { label: 'Danh sách nhiệm vụ', description: 'Xem toàn bộ nhiệm vụ khoa học & công nghệ theo năm', to: '/nhiem-vu', icon: ArrowRight },
    { label: 'Tạo nhiệm vụ mới', description: 'Đề xuất một nhiệm vụ khoa học & công nghệ mới', to: '/nhiem-vu/create', icon: Plus },
    { label: 'Quản lý hội đồng', description: 'Theo dõi hội đồng chấm điểm, nghiệm thu và tư vấn', to: '/hoi-dong', icon: ArrowRight },
  ];

  return (
    <div>
      {/* Page lead — editorial header, not a bare title bar */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-8 py-12">
          <p className="text-label uppercase tracking-wide text-primary">Tổng quan</p>
          <h1 className="mt-2 text-display text-text-primary sm:text-hero sm:leading-[1.15]">
            Quản lý Nhiệm vụ Khoa học &amp; Công nghệ
          </h1>
          <p className="mt-3 max-w-2xl text-body text-text-secondary">
            Theo dõi tiến độ nhiệm vụ khoa học và công nghệ, hội đồng chấm điểm và nghiệm thu của đơn vị.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-10 px-8 py-10">
        {/* KPI band */}
        <section>
          <h2 className="mb-4 text-h3 text-text-primary">Số liệu hiện tại</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
        </section>

        {/* Quick actions — editorial list, not button-grid */}
        <section>
          <h2 className="mb-4 text-h3 text-text-primary">Thao tác nhanh</h2>
          <div className="divide-y divide-border overflow-hidden rounded border border-border bg-surface">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={() => navigate(action.to)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-background"
              >
                <div>
                  <p className="text-body font-medium text-text-primary">{action.label}</p>
                  <p className="mt-0.5 text-body-sm text-text-secondary">{action.description}</p>
                </div>
                <action.icon size={17} className="flex-shrink-0 text-text-muted" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
