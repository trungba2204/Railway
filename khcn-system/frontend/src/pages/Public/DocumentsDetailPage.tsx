import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { vanBanService, publicVanBanAttachments, vanBanAttachmentUrl } from '@/services/api'
import type { VanBanDto } from '@/types/api'
import { LoadingState, ErrorState, EmptyState, SectionCard, Field, FieldGrid } from '@/components/ui'
import { Paperclip, Download } from 'lucide-react'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function PublicDocumentsDetailPage() {
  const { id } = useParams<{ id: string }>()

  const { data: doc, isLoading, error } = useQuery<VanBanDto>({
    queryKey: ['public-van-ban', id],
    queryFn: async () => (await vanBanService.getById(Number(id))).data,
  })

  const { data: attachments = [] } = useQuery({
    queryKey: ['public-van-ban-dinh-kem', id],
    queryFn: async () => (await publicVanBanAttachments(Number(id))).data,
    enabled: !!doc,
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
        <ErrorState message="Không tìm thấy văn bản hoặc văn bản chưa được công bố." />
        <Link to="/van-ban" className="mt-4 inline-block text-body-sm font-medium text-secondary hover:underline">
          ← Quay lại danh sách văn bản
        </Link>
      </div>
    )

  return (
    <div className="mx-auto max-w-3xl animate-fade-up px-8 py-8">
      <Link
        to="/van-ban"
        className="mb-4 inline-block text-body-sm font-medium text-secondary transition-transform duration-150 hover:-translate-y-px hover:underline active:translate-y-0"
      >
        ← Danh sách văn bản
      </Link>

      <h1 className="text-display text-text-primary">{doc.soHieuVanBan}</h1>
      <p className="mt-2 text-body text-text-secondary">{doc.trichYeuVanBan}</p>

      <div className="mt-6 space-y-5">
        <SectionCard title="Thông tin văn bản">
          <FieldGrid>
            <Field label="Năm">{doc.nam}</Field>
            <Field label="Ngày ban hành">{new Date(doc.ngayBanHanh).toLocaleDateString('vi-VN')}</Field>
            <Field label="Người ký" span={2}>
              {doc.nguoiKy}
            </Field>
          </FieldGrid>
        </SectionCard>

        <section className="card p-6">
          <h2 className="mb-4 text-h2 text-text-primary">Văn bản đính kèm ({attachments.length})</h2>
          {attachments.length === 0 ? (
            <EmptyState icon={Paperclip} title="Không có tệp đính kèm" />
          ) : (
            <div className="space-y-2">
              {attachments.map((a) => (
                <a
                  key={a.id}
                  href={vanBanAttachmentUrl(doc.id, a.id)}
                  className="flex items-center justify-between rounded border border-border px-4 py-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-secondary hover:bg-background hover:shadow-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Paperclip size={18} strokeWidth={1.75} className="flex-shrink-0 text-text-muted" />
                    <div className="min-w-0">
                      <p className="truncate text-body-sm font-medium text-text-primary">{a.fileName}</p>
                      <p className="text-caption text-text-muted">{formatFileSize(a.fileSize)}</p>
                    </div>
                  </div>
                  <Download size={16} className="flex-shrink-0 text-secondary" />
                </a>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
