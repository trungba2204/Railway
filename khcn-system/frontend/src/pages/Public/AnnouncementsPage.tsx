import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { baiVietService } from '@/services/api'
import { LoadingState, ErrorState, EmptyState } from '@/components/ui'
import { Megaphone } from 'lucide-react'
import { Reveal } from '@/components/Reveal'

// Same honest-reuse pattern as HomePage's "Thông báo mới" section: the
// system has no distinct "Thông báo" content entity, so this page reuses
// real News (BaiViet) data rather than inventing fake announcement records.
export function AnnouncementsPage() {
  const { data: articles, isLoading, isError } = useQuery({
    queryKey: ['public-bai-viet-announcements'],
    queryFn: () => baiVietService.getAll(),
    select: (res) => res.data,
  })

  return (
    <Reveal>
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
          <nav className="flex items-center gap-2 text-body-sm text-text-muted">
            <Link to="/" className="hover:text-secondary">
              Trang chủ
            </Link>
            <span>/</span>
            <span className="font-medium text-secondary">Thông báo</span>
          </nav>
          <h1 className="mt-4 text-display text-text-primary sm:text-hero sm:leading-[1.15]">Thông báo</h1>
        </div>
      </div>

      <div className="bg-background">
        <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
          <p className="mb-8 max-w-2xl text-body-sm text-text-muted">
            Hiển thị các tin tức mới nhất — hệ thống hiện chưa có loại nội dung "thông báo" riêng biệt, nên trang này
            tái sử dụng dữ liệu Tin tức.
          </p>

          {isLoading ? (
            <LoadingState />
          ) : isError ? (
            <ErrorState message="Không thể tải thông báo." />
          ) : !articles || articles.length === 0 ? (
            <EmptyState icon={Megaphone} title="Chưa có thông báo nào" />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {articles.map((a) => (
                <Link
                  key={a.id}
                  to={`/tin-tuc/${a.id}`}
                  className="group flex flex-col rounded-md border border-border bg-surface p-6 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-secondary hover:shadow-sm"
                >
                  <span className="inline-block w-fit rounded bg-secondary-light px-2 py-0.5 text-caption font-medium uppercase tracking-wide text-secondary">
                    {a.danhMucTen ?? 'Tin tức'}
                  </span>
                  <h3 className="mt-3 line-clamp-2 text-h2 text-text-primary">{a.tieuDe}</h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-body-sm text-text-secondary">{a.tomTat}</p>
                  {a.ngayDang && (
                    <p className="mt-4 text-caption text-text-muted">
                      {new Date(a.ngayDang).toLocaleDateString('vi-VN')}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </Reveal>
  )
}
