import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { baiVietService } from '@/services/api'
import { LoadingState, ErrorState, EmptyState, PageHeader } from '@/components/ui'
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
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader title="Tin tức" description="Thông tin hoạt động khoa học, công nghệ của đơn vị" />

      <div className="flex flex-col gap-8 md:flex-row">
        <aside className="w-full flex-shrink-0 md:w-48">
          <p className="mb-2 text-label uppercase tracking-wide text-text-muted">Danh mục</p>
          <nav className="space-y-0.5">
            <button
              onClick={() => setSearchParams({})}
              className={`block w-full rounded px-2.5 py-2 text-left text-body-sm font-medium transition-colors ${
                !danhMucId ? 'bg-secondary-light text-secondary' : 'text-text-secondary hover:bg-background'
              }`}
            >
              Tất cả
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSearchParams({ danhMucId: String(c.id) })}
                className={`block w-full rounded px-2.5 py-2 text-left text-body-sm font-medium transition-colors ${
                  danhMucId === c.id ? 'bg-secondary-light text-secondary' : 'text-text-secondary hover:bg-background'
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {articles.map((a) => (
                <Link key={a.id} to={`/tin-tuc/${a.id}`} className="card p-4 transition-colors hover:border-secondary">
                  <p className="text-caption font-medium uppercase tracking-wide text-secondary">
                    {a.danhMucTen ?? 'Tin tức'}
                  </p>
                  <h3 className="mt-1 text-h3 text-text-primary">{a.tieuDe}</h3>
                  <p className="mt-2 line-clamp-2 text-body-sm text-text-secondary">{a.tomTat}</p>
                  {a.ngayDang && (
                    <p className="mt-2 text-caption text-text-muted">
                      {new Date(a.ngayDang).toLocaleDateString('vi-VN')}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
