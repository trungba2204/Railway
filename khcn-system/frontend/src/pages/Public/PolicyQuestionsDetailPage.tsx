import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { cauHoiChinhSachService } from '@/services/api'
import type { CauHoiDto } from '@/types/api'
import { LoadingState, ErrorState, StatusBadge, SectionCard } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  MO: { label: 'Chờ trả lời', tone: 'warning' },
  DA_TRA_LOI: { label: 'Đã trả lời', tone: 'success' },
}

export function PublicPolicyQuestionsDetailPage() {
  const { id } = useParams<{ id: string }>()

  const { data: question, isLoading, error } = useQuery<CauHoiDto>({
    queryKey: ['public-cau-hoi-chinh-sach', id],
    queryFn: async () => (await cauHoiChinhSachService.getById(Number(id))).data,
  })

  if (isLoading)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <LoadingState />
      </div>
    )

  if (error || !question)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <ErrorState message="Không tìm thấy câu hỏi." />
        <Link to="/hoi-dap-chinh-sach" className="mt-4 inline-block text-body-sm font-medium text-secondary hover:underline">
          ← Quay lại danh sách câu hỏi
        </Link>
      </div>
    )

  const meta = statusMeta[question.trangThai] ?? { label: question.trangThai, tone: 'neutral' as BadgeTone }

  return (
    <div className="mx-auto max-w-3xl animate-fade-up px-8 py-8">
      <Link
        to="/hoi-dap-chinh-sach"
        className="mb-4 inline-block text-body-sm font-medium text-secondary transition-transform duration-150 hover:-translate-y-px hover:underline active:translate-y-0"
      >
        ← Danh sách câu hỏi
      </Link>

      <div className="flex items-start justify-between gap-4">
        <h1 className="text-display text-text-primary">{question.tieuDe}</h1>
        <StatusBadge label={meta.label} tone={meta.tone} />
      </div>
      <p className="mt-2 text-body-sm text-text-muted">
        {question.nguoiHoiHoTen ?? 'Ẩn danh'} · {new Date(question.createdAt).toLocaleDateString('vi-VN')}
      </p>

      <div className="mt-6 space-y-5">
        <SectionCard title="Nội dung câu hỏi">
          <p className="whitespace-pre-line text-body text-text-primary">{question.noiDung}</p>
        </SectionCard>

        <SectionCard title={`Câu trả lời (${question.cauTraLoi.length})`}>
          {question.cauTraLoi.length === 0 ? (
            <p className="text-body-sm text-text-muted">Chưa có câu trả lời nào.</p>
          ) : (
            <div className="space-y-4">
              {question.cauTraLoi.map((a) => (
                <div key={a.id} className="rounded border border-border p-4">
                  <p className="whitespace-pre-line text-body text-text-primary">{a.noiDung}</p>
                  <p className="mt-2 text-caption text-text-muted">
                    {a.nguoiTraLoiHoTen ?? '—'} · {new Date(a.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
