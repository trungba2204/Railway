import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Check } from 'lucide-react';
import { baoCaoService } from '@/services/api';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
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

interface BaoCao {
  id: number;
  nhiemVuId: number;
  loaiBaoCao: string;
  kyBaoCao?: string;
  trangThai: string;
  tieuDe?: string;
  noiDung?: string;
  createdAt: string;
  updatedAt: string;
}

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  DU_THAO: { label: 'Dự thảo', tone: 'neutral' },
  DA_GUI: { label: 'Đã gửi duyệt', tone: 'warning' },
  DA_DUYET: { label: 'Đã duyệt', tone: 'success' },
};

const workflowSteps = [
  { key: 'DU_THAO', label: 'Dự thảo' },
  { key: 'DA_GUI', label: 'Gửi duyệt' },
  { key: 'DA_DUYET', label: 'Đã duyệt' },
];

function WorkflowSteps({ current }: { current: string }) {
  const currentIndex = workflowSteps.findIndex((s) => s.key === current);

  return (
    <div className="flex items-center">
      {workflowSteps.map((step, index) => {
        const done = index < currentIndex;
        const active = index === currentIndex;
        return (
          <div key={step.key} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <div
                className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-caption font-semibold ${
                  done
                    ? 'bg-success text-white'
                    : active
                    ? 'border-2 border-primary text-primary'
                    : 'border border-border text-text-muted'
                }`}
              >
                {done ? <Check size={13} /> : index + 1}
              </div>
              <span
                className={`text-body-sm ${
                  active ? 'font-semibold text-text-primary' : 'text-text-secondary'
                }`}
              >
                {step.label}
              </span>
            </div>
            {index < workflowSteps.length - 1 && (
              <div className={`mx-3 h-px flex-1 ${done ? 'bg-success' : 'bg-border'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function BaoCaoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<BaoCao>>({});

  const { data: baoCao, isLoading, error, refetch } = useQuery<BaoCao>({
    queryKey: ['bao-cao', id],
    queryFn: async () => {
      const res = await baoCaoService.getById(Number(id));
      return res.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      await baoCaoService.update(Number(id), editData);
    },
    onSuccess: () => {
      setIsEditing(false);
      refetch();
    },
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      await baoCaoService.submit(Number(id));
    },
    onSuccess: () => {
      refetch();
    },
  });

  const approveMutation = useMutation({
    mutationFn: async () => {
      await baoCaoService.approve(Number(id));
    },
    onSuccess: () => {
      refetch();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await baoCaoService.delete(Number(id));
    },
    onSuccess: () => {
      navigate(-1);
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
        <ErrorState message="Không thể tải thông tin báo cáo." />
      </div>
    );
  if (!baoCao) return null;

  const meta = statusMeta[baoCao.trangThai] ?? { label: baoCao.trangThai, tone: 'neutral' as BadgeTone };

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <BackLink label="Quay lại" />
      <PageHeader
        title={baoCao.tieuDe || `Báo cáo #${id}`}
        description={`Kỳ báo cáo: ${baoCao.kyBaoCao || 'Chưa xác định'}`}
        action={<StatusBadge label={meta.label} tone={meta.tone} />}
      />

      <div className="space-y-5">
        <SectionCard>
          <WorkflowSteps current={baoCao.trangThai} />
        </SectionCard>

        <SectionCard title="Thông tin chung">
          <FieldGrid>
            <Field label="Loại báo cáo">{baoCao.loaiBaoCao || '—'}</Field>
            <Field label="Tạo lúc">
              {formatDistanceToNow(new Date(baoCao.createdAt), { locale: vi, addSuffix: true })}
            </Field>
          </FieldGrid>

          <div className="mt-5 border-t border-border pt-5">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="label">Tiêu đề</label>
                  <input
                    type="text"
                    value={editData.tieuDe || ''}
                    onChange={(e) => setEditData({ ...editData, tieuDe: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Nội dung</label>
                  <textarea
                    value={editData.noiDung || ''}
                    onChange={(e) => setEditData({ ...editData, noiDung: e.target.value })}
                    className="input"
                    rows={6}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateMutation.mutate()}
                    disabled={updateMutation.isPending}
                    className="btn-primary btn-sm"
                  >
                    {updateMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
                  </button>
                  <button onClick={() => setIsEditing(false)} className="btn-secondary btn-sm">
                    Hủy
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="label mb-2">Nội dung</p>
                <p className="whitespace-pre-wrap rounded border border-border bg-background p-4 text-body text-text-primary">
                  {baoCao.noiDung || 'Chưa có nội dung'}
                </p>

                {baoCao.trangThai === 'DU_THAO' && (
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => {
                        setEditData(baoCao);
                        setIsEditing(true);
                      }}
                      className="btn-secondary btn-sm"
                    >
                      Chỉnh sửa
                    </button>
                    <button
                      onClick={() => submitMutation.mutate()}
                      disabled={submitMutation.isPending}
                      className="btn-primary btn-sm"
                    >
                      {submitMutation.isPending ? 'Đang gửi...' : 'Gửi duyệt'}
                    </button>
                    <button
                      onClick={() => deleteMutation.mutate()}
                      disabled={deleteMutation.isPending}
                      className="btn-danger btn-sm"
                    >
                      Xóa
                    </button>
                  </div>
                )}
                {baoCao.trangThai === 'DA_GUI' && (
                  <div className="mt-4">
                    <button
                      onClick={() => approveMutation.mutate()}
                      disabled={approveMutation.isPending}
                      className="btn-primary btn-sm"
                    >
                      {approveMutation.isPending ? 'Đang duyệt...' : 'Phê duyệt báo cáo'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </SectionCard>

        <FileAttachments entityType="BaoCao" entityId={Number(id)} />
        <AuditHistory entityType="BaoCao" entityId={Number(id)} />
      </div>
    </div>
  );
}
