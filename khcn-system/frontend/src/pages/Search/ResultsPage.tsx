import { useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { searchService } from '@/services/api'
import { PageHeader, LoadingState, EmptyState, StatusBadge } from '@/components/ui'
import { SearchX } from 'lucide-react'

export function SearchResultsPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const q = params.get('q') ?? ''

  const { data, isLoading } = useQuery({
    queryKey: ['search', q],
    queryFn: () => searchService.search(q),
    select: (res) => res.data,
    enabled: q.length > 0,
  })

  const sections = data
    ? [
        {
          key: 'news',
          title: 'Tin tức',
          total: data.news.totalCount,
          seeAll: `/tin-tuc?q=${encodeURIComponent(q)}`,
          rows: data.news.items.map((n) => ({ id: n.id, label: n.tieuDe, to: `/tin-tuc/${n.id}`, meta: n.danhMucTen })),
        },
        {
          key: 'documents',
          title: 'Văn bản',
          total: data.documents.totalCount,
          seeAll: `/van-ban?q=${encodeURIComponent(q)}`,
          rows: data.documents.items.map((v) => ({ id: v.id, label: `${v.soHieuVanBan} — ${v.trichYeuVanBan}`, to: `/van-ban/${v.id}`, meta: String(v.nam) })),
        },
        {
          key: 'tasks',
          title: 'Nhiệm vụ KHCN',
          total: data.tasks.totalCount,
          seeAll: `/nhiem-vu?q=${encodeURIComponent(q)}`,
          rows: data.tasks.items.map((t) => ({ id: t.id, label: t.tenNhiemVu, to: `/nhiem-vu/${t.id}`, meta: String(t.namKeHoach) })),
        },
        {
          key: 'policyQuestions',
          title: 'Hỏi đáp chính sách',
          total: data.policyQuestions.totalCount,
          seeAll: `/hoi-dap-chinh-sach?q=${encodeURIComponent(q)}`,
          rows: data.policyQuestions.items.map((c) => ({ id: c.id, label: c.tieuDe, to: `/hoi-dap-chinh-sach/${c.id}`, meta: c.trangThai })),
        },
      ]
    : []

  const hasAnyResults = sections.some((s) => s.total > 0)

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <PageHeader title="Kết quả tìm kiếm" description={`Từ khóa: "${q}"`} />

      {isLoading ? (
        <LoadingState />
      ) : !hasAnyResults ? (
        <EmptyState icon={SearchX} title="Không tìm thấy kết quả" description="Hãy thử từ khóa khác." />
      ) : (
        <div className="space-y-6">
          {sections
            .filter((s) => s.total > 0)
            .map((s) => (
              <div key={s.key} className="card p-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-h3 text-text-primary">{s.title}</p>
                  <StatusBadge label={`${s.total} kết quả`} tone="info" />
                </div>
                <div className="space-y-1.5">
                  {s.rows.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => navigate(r.to)}
                      className="flex w-full items-center justify-between rounded px-3 py-2 text-left text-body-sm transition-colors hover:bg-background"
                    >
                      <span className="text-text-primary">{r.label}</span>
                      <span className="text-caption text-text-muted">{r.meta}</span>
                    </button>
                  ))}
                </div>
                {s.total > s.rows.length && (
                  <button onClick={() => navigate(s.seeAll)} className="mt-2 text-body-sm font-medium text-primary hover:underline">
                    Xem tất cả {s.total} kết quả trong {s.title.toLowerCase()}
                  </button>
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
