import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { FileText } from 'lucide-react';
import { apiClient } from '@/services/api';
import { FileAttachments } from '@/components/FileAttachments';
import { AuditHistory } from '@/components/AuditHistory';
import {
  BackLink,
  PageHeader,
  StatusBadge,
  LoadingState,
  ErrorState,
  SectionCard,
  Field,
  FieldGrid,
} from '@/components/ui';
import type { BadgeTone } from '@/components/ui';

interface NhiemVuDetail {
  id: number;
  maNhiemVu?: string;
  tenNhiemVu: string;
  namKeHoach: number;
  loaiNhiemVuId: number;
  linhVucId: number;
  trangThai: string;
  xepLoaiNghiemThu?: string;
  hoiDong: {
    id: number;
    trangThai: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  DE_XUAT: { label: 'Đề xuất', tone: 'neutral' },
  DANG_THUC_HIEN: { label: 'Đang thực hiện', tone: 'info' },
  HOAN_THANH: { label: 'Hoàn thành', tone: 'success' },
  HUY: { label: 'Hủy', tone: 'danger' },
};

const statuses = ['DE_XUAT', 'DANG_THUC_HIEN', 'HOAN_THANH', 'HUY'];

export function NhiemVuDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedStatus, setSelectedStatus] = useState<string>('');

  const { data: nhiemVu, isLoading, error } = useQuery<NhiemVuDetail>({
    queryKey: ['nhiem-vu', id],
    queryFn: async () => {
      const res = await apiClient.get(`/nhiem-vu/${id}`);
      return res.data;
    },
  });

  const changeStatusMutation = useMutation({
    mutationFn: async (newStatus: string) => {
      await apiClient.post(`/nhiem-vu/${id}/change-status`, {
        newStatus,
      });
    },
    onSuccess: () => {
      setSelectedStatus('');
      window.location.reload();
    },
  });

  if (isLoading)
    return (
      <div className="mx-auto max-w-4xl px-8 py-8">
        <LoadingState />
      </div>
    );
  if (error)
    return (
      <div className="mx-auto max-w-4xl px-8 py-8">
        <ErrorState message="Không thể tải thông tin nhiệm vụ." />
      </div>
    );
  if (!nhiemVu) return null;

  const nextStatuses = statuses.filter(
    (s) => statuses.indexOf(s) > statuses.indexOf(nhiemVu.trangThai)
  );
  const currentMeta = statusMeta[nhiemVu.trangThai] ?? { label: nhiemVu.trangThai, tone: 'neutral' as BadgeTone };

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <BackLink to="/nhiem-vu" label="Danh sách nhiệm vụ" />
      <PageHeader
        title={nhiemVu.tenNhiemVu}
        description={`Mã nhiệm vụ ${nhiemVu.maNhiemVu || '—'} · Năm kế hoạch ${nhiemVu.namKeHoach}`}
        action={<StatusBadge label={currentMeta.label} tone={currentMeta.tone} />}
      />

      <div className="space-y-5">
        <SectionCard title="Thông tin chung">
          <FieldGrid>
            <Field label="Mã nhiệm vụ">{nhiemVu.maNhiemVu || '—'}</Field>
            <Field label="Năm thực hiện">{nhiemVu.namKeHoach}</Field>
            <Field label="Tên nhiệm vụ" span={2}>
              {nhiemVu.tenNhiemVu}
            </Field>
            <Field label="Xếp loại nghiệm thu">
              {nhiemVu.xepLoaiNghiemThu || 'Chưa xếp loại'}
            </Field>
          </FieldGrid>

          {nextStatuses.length > 0 && (
            <div className="mt-6 border-t border-border pt-5">
              <p className="label mb-3">Chuyển trạng thái</p>
              <div className="flex flex-wrap gap-2">
                {nextStatuses.map((status) => {
                  const meta = statusMeta[status];
                  const active = selectedStatus === status;
                  return (
                    <button
                      key={status}
                      onClick={() => setSelectedStatus(status)}
                      className={`rounded border px-3.5 py-1.5 text-body-sm font-medium transition-colors ${
                        active
                          ? 'border-primary bg-primary-light text-primary'
                          : 'border-border text-text-secondary hover:border-primary hover:text-primary'
                      }`}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>

              {selectedStatus && (
                <div className="mt-4 rounded border border-primary-light bg-primary-light px-4 py-3.5">
                  <p className="mb-3 text-body-sm text-text-primary">
                    Xác nhận chuyển trạng thái sang{' '}
                    <strong>{statusMeta[selectedStatus]?.label}</strong>?
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => changeStatusMutation.mutate(selectedStatus)}
                      disabled={changeStatusMutation.isPending}
                      className="btn-primary btn-sm"
                    >
                      {changeStatusMutation.isPending ? 'Đang xử lý...' : 'Xác nhận'}
                    </button>
                    <button onClick={() => setSelectedStatus('')} className="btn-secondary btn-sm">
                      Hủy
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </SectionCard>

        {nhiemVu.hoiDong && nhiemVu.hoiDong.length > 0 && (
          <SectionCard title={`Hội đồng liên quan (${nhiemVu.hoiDong.length})`}>
            <div className="space-y-2">
              {nhiemVu.hoiDong.map((hd) => {
                const meta = statusMeta[hd.trangThai] ?? { label: hd.trangThai, tone: 'neutral' as BadgeTone };
                return (
                  <button
                    key={hd.id}
                    onClick={() => navigate(`/hoi-dong/${hd.id}`)}
                    className="flex w-full items-center justify-between rounded border border-border px-4 py-3 text-left transition-colors hover:border-primary hover:bg-primary-light"
                  >
                    <span className="flex items-center gap-2 text-body-sm text-text-primary">
                      <FileText size={15} className="text-text-muted" />
                      Hội đồng #{hd.id}
                    </span>
                    <StatusBadge label={meta.label} tone={meta.tone} />
                  </button>
                );
              })}
            </div>
          </SectionCard>
        )}

        <FileAttachments entityType="NhiemVu" entityId={Number(id)} />
        <AuditHistory entityType="NhiemVu" entityId={Number(id)} />
      </div>
    </div>
  );
}
