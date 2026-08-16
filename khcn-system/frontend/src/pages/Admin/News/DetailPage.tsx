import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { baiVietService, getErrorMessage } from '@/services/api'
import type { BaiVietDto } from '@/types/api'
import { AuditHistory } from '@/components/AuditHistory'
import { BackLink, PageHeader, StatusBadge, LoadingState, ErrorState, SectionCard, Field, FieldGrid, Button } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  NHAP: { label: 'Nháp', tone: 'neutral' },
  CHO_DUYET: { label: 'Chờ duyệt', tone: 'warning' },
  DA_DANG: { label: 'Đã đăng', tone: 'success' },
  TU_CHOI: { label: 'Bị từ chối', tone: 'danger' },
}

export function AdminNewsDetailPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const [actionError, setActionError] = useState('')
  const [showReject, setShowReject] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const { data: article, isLoading, error } = useQuery<BaiVietDto>({
    queryKey: ['bai-viet', id],
    queryFn: async () => (await baiVietService.getById(Number(id))).data,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['bai-viet', id] })

  const submitMutation = useMutation({
    mutationFn: () => baiVietService.submit(Number(id)),
    onSuccess: invalidate,
    onError: (err) => setActionError(getErrorMessage(err, 'Không thể gửi duyệt bài viết')),
  })
  const approveMutation = useMutation({
    mutationFn: () => baiVietService.approve(Number(id)),
    onSuccess: invalidate,
    onError: (err) => setActionError(getErrorMessage(err, 'Không thể duyệt bài viết')),
  })
  const rejectMutation = useMutation({
    mutationFn: () => baiVietService.reject(Number(id), rejectReason),
    onSuccess: () => {
      setShowReject(false)
      setRejectReason('')
      invalidate()
    },
    onError: (err) => setActionError(getErrorMessage(err, 'Không thể từ chối bài viết')),
  })

  if (isLoading)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <LoadingState />
      </div>
    )
  if (error || !article)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <ErrorState message="Không thể tải bài viết." />
      </div>
    )

  const meta = statusMeta[article.trangThai] ?? { label: article.trangThai, tone: 'neutral' as BadgeTone }

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <BackLink to="/quan-tri/tin-tuc" label="Danh sách tin tức" />
      <PageHeader
        title={article.tieuDe}
        description={`${article.danhMucTen ?? ''} · Tác giả: ${article.tacGiaHoTen ?? '—'}`}
        action={<StatusBadge label={meta.label} tone={meta.tone} />}
      />

      <div className="space-y-5">
        <SectionCard>
          <FieldGrid>
            <Field label="Tóm tắt" span={2}>
              {article.tomTat}
            </Field>
            {article.lyDoTuChoi && (
              <Field label="Lý do từ chối" span={2}>
                <p className="rounded border border-danger-light bg-danger-light px-3 py-2 text-body-sm text-danger">
                  {article.lyDoTuChoi}
                </p>
              </Field>
            )}
          </FieldGrid>

          <div className="mt-5 border-t border-border pt-5">
            <p className="whitespace-pre-line text-body text-text-primary">{article.noiDung}</p>
          </div>

          {actionError && (
            <div className="mt-5 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              {actionError}
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-5">
            {(article.trangThai === 'NHAP' || article.trangThai === 'TU_CHOI') && (
              <Button size="sm" loading={submitMutation.isPending} onClick={() => submitMutation.mutate()}>
                Gửi duyệt
              </Button>
            )}
            {article.trangThai === 'CHO_DUYET' && (
              <>
                <Button size="sm" loading={approveMutation.isPending} onClick={() => approveMutation.mutate()}>
                  Duyệt đăng
                </Button>
                <Button size="sm" variant="danger" onClick={() => setShowReject(true)}>
                  Từ chối
                </Button>
              </>
            )}
          </div>

          {showReject && (
            <div className="mt-4 rounded border border-danger-light bg-danger-light p-4">
              <p className="mb-2 text-h3 text-text-primary">Từ chối bài viết</p>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Nhập lý do từ chối..."
                className="input mb-3"
                rows={3}
              />
              <div className="flex gap-2">
                <Button size="sm" variant="danger" loading={rejectMutation.isPending} onClick={() => rejectMutation.mutate()}>
                  Xác nhận từ chối
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setShowReject(false)}>
                  Hủy
                </Button>
              </div>
            </div>
          )}
        </SectionCard>

        <AuditHistory entityType="BaiViet" entityId={Number(id)} />
      </div>
    </div>
  )
}
