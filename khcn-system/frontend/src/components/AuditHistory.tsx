import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ChevronDown, History } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { auditLogService } from '@/services/api';
import { StatusBadge } from '@/components/ui';
import type { BadgeTone } from '@/components/ui';

interface AuditEntry {
  id: number;
  hanhDong: string;
  giaTriCu?: string;
  giaTriMoi?: string;
  thucHienBoi?: number;
  diaChiIp?: string;
  thucHienLuc: string;
}

interface AuditHistoryProps {
  entityType: 'NhiemVu' | 'HoiDong' | 'HoiDongThanhVien' | 'PhieuChamDiem' | 'BaoCao' | 'HopDongKhcn' | 'DeXuatNhiemVu' | 'VanBan' | 'BaiViet';
  entityId: number;
}

const actionMeta: Record<string, { label: string; tone: BadgeTone }> = {
  CREATE: { label: 'Tạo mới', tone: 'success' },
  UPDATE: { label: 'Cập nhật', tone: 'info' },
  DELETE: { label: 'Xóa', tone: 'danger' },
};

function diffFields(oldJson?: string, newJson?: string): { field: string; from: unknown; to: unknown }[] {
  const oldObj: Record<string, unknown> = oldJson ? JSON.parse(oldJson) : {};
  const newObj: Record<string, unknown> = newJson ? JSON.parse(newJson) : {};
  const keys = new Set([...Object.keys(oldObj), ...Object.keys(newObj)]);
  const diffs: { field: string; from: unknown; to: unknown }[] = [];

  keys.forEach((key) => {
    if (key === 'UpdatedAt' || key === 'CreatedAt') return;
    const from = oldObj[key];
    const to = newObj[key];
    if (JSON.stringify(from) !== JSON.stringify(to)) {
      diffs.push({ field: key, from, to });
    }
  });

  return diffs;
}

export function AuditHistory({ entityType, entityId }: AuditHistoryProps) {
  const [expanded, setExpanded] = useState<number | null>(null);

  const { data: entries = [], isLoading } = useQuery<AuditEntry[]>({
    queryKey: ['audit-log', entityType, entityId],
    queryFn: async () => {
      const res = await auditLogService.getByEntity(entityType, entityId);
      return res.data;
    },
  });

  if (isLoading) return null;
  if (entries.length === 0) return null;

  return (
    <section className="card p-6">
      <div className="mb-5 flex items-center gap-2">
        <History size={17} strokeWidth={1.75} className="text-text-muted" />
        <h2 className="text-h2 text-text-primary">Lịch sử thao tác ({entries.length})</h2>
      </div>

      <div className="space-y-2">
        {entries.map((entry) => {
          const diffs = entry.hanhDong === 'UPDATE' ? diffFields(entry.giaTriCu, entry.giaTriMoi) : [];
          const isExpanded = expanded === entry.id;
          const meta = actionMeta[entry.hanhDong] ?? { label: entry.hanhDong, tone: 'neutral' as BadgeTone };
          const canExpand = diffs.length > 0;

          return (
            <div key={entry.id} className="rounded border border-border px-4 py-3">
              <button
                onClick={() => canExpand && setExpanded(isExpanded ? null : entry.id)}
                className={`flex w-full items-center justify-between gap-3 text-left ${canExpand ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <div className="flex items-center gap-3">
                  <StatusBadge label={meta.label} tone={meta.tone} />
                  <span className="text-body-sm text-text-secondary">
                    {formatDistanceToNow(new Date(entry.thucHienLuc), { locale: vi, addSuffix: true })}
                  </span>
                  {entry.thucHienBoi && (
                    <span className="text-caption text-text-muted">Người dùng #{entry.thucHienBoi}</span>
                  )}
                </div>
                {canExpand && (
                  <span className="flex items-center gap-1 text-body-sm text-primary">
                    {diffs.length} thay đổi
                    <ChevronDown
                      size={14}
                      className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </span>
                )}
              </button>

              {isExpanded && diffs.length > 0 && (
                <div className="mt-3 space-y-1.5 border-t border-border pt-3">
                  {diffs.map((d) => (
                    <div key={d.field} className="flex gap-2 text-body-sm">
                      <span className="min-w-[120px] font-medium text-text-secondary">{d.field}</span>
                      <span className="text-danger line-through">{String(d.from ?? '(trống)')}</span>
                      <span className="text-text-muted">→</span>
                      <span className="text-success">{String(d.to ?? '(trống)')}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
