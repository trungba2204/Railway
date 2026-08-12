import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { EmptyState, StatusBadge } from '@/components/ui';
import type { BadgeTone } from '@/components/ui';
import { History } from 'lucide-react';

export interface TimelineEvent {
  id: number;
  status: string;
  createdAt: string;
  createdBy?: string;
  notes?: string;
}

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  DE_XUAT: { label: 'Đề xuất', tone: 'neutral' },
  DANG_THUC_HIEN: { label: 'Đang thực hiện', tone: 'info' },
  DA_NGHIEM_THU_TCT: { label: 'Đã nghiệm thu', tone: 'success' },
  HOAN_THANH: { label: 'Hoàn thành', tone: 'success' },
  HUY: { label: 'Hủy', tone: 'danger' },
};

interface WorkflowTimelineProps {
  events: TimelineEvent[];
  currentStatus: string;
}

export function WorkflowTimeline({ events }: WorkflowTimelineProps) {
  if (events.length === 0) {
    return <EmptyState icon={History} title="Chưa có lịch sử chuyển trạng thái" />;
  }

  const sortedEvents = [...events].reverse();

  return (
    <div className="space-y-0">
      {sortedEvents.map((event, index) => {
        const meta = statusMeta[event.status] ?? { label: event.status, tone: 'neutral' as BadgeTone };
        const isLast = index === sortedEvents.length - 1;

        return (
          <div key={event.id} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-primary" />
              {!isLast && <div className="w-px flex-1 bg-border" />}
            </div>

            <div className={`min-w-0 flex-1 ${isLast ? '' : 'pb-5'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <StatusBadge label={meta.label} tone={meta.tone} />
                  {event.createdBy && (
                    <p className="mt-1.5 text-body-sm text-text-secondary">
                      Người tạo: {event.createdBy}
                    </p>
                  )}
                </div>
                <span className="flex-shrink-0 text-caption text-text-muted">
                  {formatDistanceToNow(new Date(event.createdAt), { locale: vi, addSuffix: true })}
                </span>
              </div>
              {event.notes && (
                <p className="mt-2 rounded border border-border bg-background px-3 py-2 text-body-sm text-text-secondary">
                  {event.notes}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
