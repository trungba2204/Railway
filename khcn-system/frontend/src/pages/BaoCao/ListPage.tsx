import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, FileText } from 'lucide-react';
import { baoCaoService } from '@/services/api';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import {
  BackLink,
  PageHeader,
  StatusBadge,
  EmptyState,
  LoadingState,
} from '@/components/ui';
import type { BadgeTone } from '@/components/ui';

interface BaoCao {
  id: number;
  nhiemVuId: number;
  loaiBaoCao: string;
  kyBaoCao?: string;
  trangThai: string;
  tieuDe?: string;
  createdAt: string;
  updatedAt: string;
}

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  DU_THAO: { label: 'Dự thảo', tone: 'neutral' },
  DA_GUI: { label: 'Đã gửi duyệt', tone: 'warning' },
  DA_DUYET: { label: 'Đã duyệt', tone: 'success' },
};

export function BaoCaoListPage() {
  const { nhiemVuId } = useParams<{ nhiemVuId: string }>();
  const navigate = useNavigate();

  const { data: baoCaos = [], isLoading } = useQuery<BaoCao[]>({
    queryKey: ['bao-cao', nhiemVuId],
    queryFn: async () => {
      const res = await baoCaoService.getByNhiemVu(Number(nhiemVuId));
      return res.data;
    },
  });

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <BackLink to={`/nhiem-vu/${nhiemVuId}`} label="Chi tiết nhiệm vụ" />
      <PageHeader
        title="Báo cáo nhiệm vụ"
        description={`Danh sách báo cáo của nhiệm vụ #${nhiemVuId}`}
        action={
          <button
            onClick={() => navigate(`/nhiem-vu/${nhiemVuId}/bao-cao/create`)}
            className="btn-primary btn-md"
          >
            <Plus size={15} />
            Tạo báo cáo
          </button>
        }
      />

      {isLoading ? (
        <div className="card">
          <LoadingState />
        </div>
      ) : baoCaos.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FileText}
            title="Chưa có báo cáo nào"
            description="Nhiệm vụ này chưa có báo cáo nào được tạo."
            action={
              <button
                onClick={() => navigate(`/nhiem-vu/${nhiemVuId}/bao-cao/create`)}
                className="btn-primary btn-sm"
              >
                <Plus size={14} />
                Tạo báo cáo mới
              </button>
            }
          />
        </div>
      ) : (
        <div className="space-y-3">
          {baoCaos.map((bc) => {
            const meta = statusMeta[bc.trangThai] ?? { label: bc.trangThai, tone: 'neutral' as BadgeTone };
            return (
              <button
                key={bc.id}
                onClick={() => navigate(`/bao-cao/${bc.id}`)}
                className="card flex w-full items-start justify-between p-4 text-left transition-colors hover:border-primary"
              >
                <div className="min-w-0">
                  <p className="text-h3 text-text-primary">{bc.tieuDe || `Báo cáo #${bc.id}`}</p>
                  <p className="mt-1 text-body-sm text-text-secondary">
                    Kỳ báo cáo: {bc.kyBaoCao || 'Chưa xác định'}
                  </p>
                  <p className="mt-1.5 text-caption text-text-muted">
                    {formatDistanceToNow(new Date(bc.createdAt), { locale: vi, addSuffix: true })}
                  </p>
                </div>
                <StatusBadge label={meta.label} tone={meta.tone} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
