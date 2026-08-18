import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { baiVietService } from '@/services/api'
import { LoadingState, ErrorState, EmptyState } from '@/components/ui'
import { Reveal } from '@/components/Reveal'
import { Newspaper } from 'lucide-react'

export function PublicNewsListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const danhMucId = searchParams.get('danhMucId') ? Number(searchParams.get('danhMucId')) : undefined

  const { data: categories = [] } = useQuery({
    queryKey: ['public-bai-viet-danh-muc'],
    queryFn: () => baiVietService.getCategories(),
    select: (res) => res.data,
  })

  const { data: articles, isLoading, isError } = useQuery({
    queryKey: ['public-bai-viet', danhMucId],
    queryFn: () => baiVietService.getAll(danhMucId),
    select: (res) => res.data,
  })

  return (
    <div>
      <div className="animate-fade-up border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
          <nav className="flex items-center gap-2 text-body-sm text-text-muted">
            <Link to="/" className="hover:text-secondary">
              Trang chủ
            </Link>
            <span>/</span>
            <span className="font-medium text-secondary">Tin tức</span>
          </nav>
          <h1 className="mt-4 text-display text-text-primary sm:text-hero sm:leading-[1.15]">
            Tin tức &amp; hoạt động
          </h1>
        </div>
      </div>

      <div className="bg-background">
        <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
          <div className="flex flex-col gap-8 md:flex-row">
            <aside className="w-full flex-shrink-0 md:w-48">
              <p className="mb-2 text-label uppercase tracking-wide text-text-muted">Danh mục</p>
              <nav className="space-y-0.5">
                <button
                  onClick={() => setSearchParams({})}
                  className={`block w-full rounded px-2.5 py-2 text-left text-body-sm font-medium transition-colors ${
                    !danhMucId ? 'bg-secondary-light text-secondary' : 'text-text-secondary hover:bg-surface'
                  }`}
                >
                  Tất cả
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSearchParams({ danhMucId: String(c.id) })}
                    className={`block w-full rounded px-2.5 py-2 text-left text-body-sm font-medium transition-colors ${
                      danhMucId === c.id ? 'bg-secondary-light text-secondary' : 'text-text-secondary hover:bg-surface'
                    }`}
                  >
                    {c.ten}
                  </button>
                ))}
              </nav>
            </aside>

            <div className="min-w-0 flex-1">
              {isLoading ? (
                <LoadingState />
              ) : isError ? (
                <ErrorState message="Không thể tải tin tức." />
              ) : !articles || articles.length === 0 ? (
                <EmptyState icon={Newspaper} title="Chưa có tin tức nào" />
              ) : (
                <Reveal className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {articles.map((a) => (
                    <Link
                      key={a.id}
                      to={`/tin-tuc/${a.id}`}
                      className="group rounded-md border border-border bg-surface p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-secondary hover:shadow-md"
                    >
                      <p className="text-caption font-medium uppercase tracking-wide text-secondary">
                        {a.danhMucTen ?? 'Tin tức'}
                      </p>
                      <h3 className="mt-1 text-h3 text-text-primary transition-colors duration-200 group-hover:text-secondary">{a.tieuDe}</h3>
                      <p className="mt-2 line-clamp-2 text-body-sm text-text-secondary">{a.tomTat}</p>
                      {a.ngayDang && (
                        <p className="mt-2 text-caption text-text-muted">
                          {new Date(a.ngayDang).toLocaleDateString('vi-VN')}
                        </p>
                      )}
                    </Link>
                  ))}
                </Reveal>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
