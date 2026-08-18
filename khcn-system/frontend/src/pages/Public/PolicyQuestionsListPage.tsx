import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { cauHoiChinhSachService } from '@/services/api'
import type { CauHoiListDto } from '@/types/api'
import { LoadingState, ErrorState, EmptyState, PageHeader, StatusBadge } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'
import { MessageCircleQuestion } from 'lucide-react'
import { Reveal } from '@/components/Reveal'

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  MO: { label: 'Chờ trả lời', tone: 'warning' },
  DA_TRA_LOI: { label: 'Đã trả lời', tone: 'success' },
}

export function PublicPolicyQuestionsListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') ?? ''

  const { data: questions, isLoading, isError } = useQuery({
    queryKey: ['public-cau-hoi-chinh-sach', status],
    queryFn: () => cauHoiChinhSachService.getAll(status || undefined),
    select: (res) => res.data,
  })

  return (
    <div className="mx-auto max-w-5xl animate-fade-up px-8 py-8">
      <PageHeader title="Hỏi đáp chính sách" description="Câu hỏi và giải đáp về chính sách, quy định của đơn vị" />

      <div className="mb-4 flex gap-2">
        {[
          { value: '', label: 'Tất cả' },
          { value: 'MO', label: 'Chờ trả lời' },
          { value: 'DA_TRA_LOI', label: 'Đã trả lời' },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setSearchParams(tab.value ? { status: tab.value } : {})}
            className={`rounded px-3 py-1.5 text-body-sm font-medium transition-colors ${
              status === tab.value ? 'bg-secondary text-white' : 'border border-border text-text-secondary hover:bg-background'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState message="Không thể tải danh sách câu hỏi." />
      ) : !questions || questions.length === 0 ? (
        <EmptyState icon={MessageCircleQuestion} title="Chưa có câu hỏi nào" />
      ) : (
        <Reveal className="space-y-2">
          {questions.map((q: CauHoiListDto) => {
            const meta = statusMeta[q.trangThai] ?? { label: q.trangThai, tone: 'neutral' as BadgeTone }
            return (
              <Link
                key={q.id}
                to={`/hoi-dap-chinh-sach/${q.id}`}
                className="card group flex items-center justify-between gap-4 p-4 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-secondary hover:shadow-sm"
              >
                <div className="min-w-0">
                  <p className="truncate text-body font-medium text-text-primary transition-colors group-hover:text-secondary">
                    {q.tieuDe}
                  </p>
                  <p className="mt-1 text-caption text-text-muted">
                    {q.nguoiHoiHoTen ?? 'Ẩn danh'} · {new Date(q.createdAt).toLocaleDateString('vi-VN')} · {q.soCauTraLoi} trả lời
                  </p>
                </div>
                <StatusBadge label={meta.label} tone={meta.tone} />
              </Link>
            )
          })}
        </Reveal>
      )}
    </div>
  )
}
