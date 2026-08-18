import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { baiVietService } from '@/services/api'
import type { BaiVietDto } from '@/types/api'
import { LoadingState, ErrorState } from '@/components/ui'

export function PublicNewsDetailPage() {
  const { id } = useParams<{ id: string }>()

  const { data: article, isLoading, error } = useQuery<BaiVietDto>({
    queryKey: ['public-bai-viet', id],
    queryFn: async () => (await baiVietService.getById(Number(id))).data,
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
        <ErrorState message="Không tìm thấy bài viết hoặc bài viết chưa được đăng." />
        <Link to="/tin-tuc" className="mt-4 inline-block text-body-sm font-medium text-secondary hover:underline">
          ← Quay lại danh sách tin tức
        </Link>
      </div>
    )

  return (
    <div className="mx-auto max-w-3xl animate-fade-up px-8 py-8">
      <Link
        to="/tin-tuc"
        className="mb-4 inline-block text-body-sm font-medium text-secondary transition-transform duration-150 hover:-translate-y-px hover:underline active:translate-y-0"
      >
        ← Danh sách tin tức
      </Link>

      <p className="text-caption font-medium uppercase tracking-wide text-secondary">
        {article.danhMucTen ?? 'Tin tức'}
      </p>
      <h1 className="mt-2 text-display text-text-primary">{article.tieuDe}</h1>
      {article.ngayDang && (
        <p className="mt-2 text-body-sm text-text-muted">
          Đăng ngày {new Date(article.ngayDang).toLocaleDateString('vi-VN')}
        </p>
      )}

      <div className="mt-6 border-t border-border pt-6">
        <p className="text-body font-medium text-text-secondary">{article.tomTat}</p>
        <p className="mt-4 whitespace-pre-line text-body text-text-primary">{article.noiDung}</p>
      </div>
    </div>
  )
}
