import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { baiVietService } from '@/services/api'
import { LoadingState, ErrorState, EmptyState } from '@/components/ui'
import { Newspaper } from 'lucide-react'

export function HomePage() {
  const { data: articles, isLoading, isError } = useQuery({
    queryKey: ['public-bai-viet-latest'],
    queryFn: () => baiVietService.getAll(),
    select: (res) => res.data.slice(0, 4),
  })

  return (
    <div>
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-8 py-12">
          <p className="text-label uppercase tracking-wide text-primary">Cổng thông tin công khai</p>
          <h1 className="mt-2 text-display text-text-primary sm:text-hero sm:leading-[1.15]">
            Hệ thống Quản lý Khoa học &amp; Công nghệ
          </h1>
          <p className="mt-3 max-w-2xl text-body text-text-secondary">
            Thông tin về hoạt động khoa học, công nghệ và các nhiệm vụ nghiên cứu của Tổng công ty Đường sắt Việt Nam.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-10 px-8 py-10">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-h2 text-text-primary">Tin tức mới nhất</h2>
            <Link to="/tin-tuc" className="text-body-sm font-medium text-primary hover:underline">
              Xem tất cả →
            </Link>
          </div>

          {isLoading ? (
            <LoadingState />
          ) : isError ? (
            <ErrorState message="Không thể tải tin tức." />
          ) : !articles || articles.length === 0 ? (
            <EmptyState icon={Newspaper} title="Chưa có tin tức nào được đăng" />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {articles.map((a) => (
                <Link key={a.id} to={`/tin-tuc/${a.id}`} className="card p-4 transition-colors hover:border-primary">
                  <p className="text-caption font-medium uppercase tracking-wide text-primary">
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
        </section>
      </div>
    </div>
  )
}
