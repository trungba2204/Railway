import { useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import { vanBanService, getErrorMessage } from '@/services/api'
import type { VanBanDto } from '@/types/api'
import { FileAttachments } from '@/components/FileAttachments'
import { AuditHistory } from '@/components/AuditHistory'
import { BackLink, PageHeader, StatusBadge, LoadingState, ErrorState, SectionCard, Field, FieldGrid, Button } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  NHAP: { label: 'Nháp', tone: 'neutral' },
  CHO_DUYET: { label: 'Chờ duyệt', tone: 'warning' },
  DA_DUYET: { label: 'Đã duyệt', tone: 'success' },
  TU_CHOI: { label: 'Bị từ chối', tone: 'danger' },
}

export function AdminDocumentsDetailPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const [actionError, setActionError] = useState('')
  const [showReject, setShowReject] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const { data: doc, isLoading, error } = useQuery<VanBanDto>({
    queryKey: ['van-ban', id],
    queryFn: async () => (await vanBanService.getById(Number(id))).data,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['van-ban', id] })

  const submitMutation = useMutation({
    mutationFn: () => vanBanService.submit(Number(id)),
    onSuccess: invalidate,
    onError: (err) => setActionError(getErrorMessage(err, 'Không thể gửi duyệt văn bản')),
  })
  const approveMutation = useMutation({
    mutationFn: () => vanBanService.approve(Number(id)),
    onSuccess: invalidate,
    onError: (err) => setActionError(getErrorMessage(err, 'Không thể duyệt văn bản')),
  })
  const rejectMutation = useMutation({
    mutationFn: () => vanBanService.reject(Number(id), rejectReason),
    onSuccess: () => {
      setShowReject(false)
      setRejectReason('')
      invalidate()
    },
    onError: (err) => setActionError(getErrorMessage(err, 'Không thể từ chối văn bản')),
  })

  if (isLoading)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <LoadingState />
      </div>
    )
  if (error || !doc)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <ErrorState message="Không thể tải văn bản." />
      </div>
    )

  const meta = statusMeta[doc.trangThai] ?? { label: doc.trangThai, tone: 'neutral' as BadgeTone }

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <BackLink to="/quan-tri/van-ban" label="Danh sách văn bản" />
      <PageHeader
        title={doc.soHieuVanBan}
        description={doc.trichYeuVanBan}
        action={<StatusBadge label={meta.label} tone={meta.tone} />}
      />

      <div className="space-y-5">
        <SectionCard title="Thông tin văn bản">
          <FieldGrid>
            <Field label="Năm">{doc.nam}</Field>
            <Field label="Ngày ban hành">{new Date(doc.ngayBanHanh).toLocaleDateString('vi-VN')}</Field>
            <Field label="Người ký" span={2}>
              {doc.nguoiKy}
            </Field>
            {doc.nguoiDuyetHoTen && <Field label="Người duyệt">{doc.nguoiDuyetHoTen}</Field>}
            {doc.ngayDuyet && <Field label="Ngày duyệt">{new Date(doc.ngayDuyet).toLocaleDateString('vi-VN')}</Field>}
            {doc.lyDoTuChoi && (
              <Field label="Lý do từ chối" span={2}>
                <p className="rounded border border-danger-light bg-danger-light px-3 py-2 text-body-sm text-danger">
                  {doc.lyDoTuChoi}
                </p>
              </Field>
            )}
          </FieldGrid>

          {actionError && (
            <div className="mt-5 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              {actionError}
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-5">
            {(doc.trangThai === 'NHAP' || doc.trangThai === 'TU_CHOI') && (
              <Button size="sm" loading={submitMutation.isPending} onClick={() => submitMutation.mutate()}>
                Gửi duyệt
              </Button>
            )}
            {doc.trangThai === 'CHO_DUYET' && (
              <>
                <Button size="sm" loading={approveMutation.isPending} onClick={() => approveMutation.mutate()}>
                  Duyệt văn bản
                </Button>
                <Button size="sm" variant="danger" onClick={() => setShowReject(true)}>
                  Từ chối
                </Button>
              </>
            )}
          </div>

          {showReject && (
            <div className="mt-4 rounded border border-danger-light bg-danger-light p-4">
              <p className="mb-2 text-h3 text-text-primary">Từ chối văn bản</p>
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

        <FileAttachments entityType="VanBan" entityId={Number(id)} />
        <AuditHistory entityType="VanBan" entityId={Number(id)} />
      </div>
    </div>
  )
}
