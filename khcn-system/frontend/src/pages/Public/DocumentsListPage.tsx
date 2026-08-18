import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { vanBanService } from '@/services/api'
import type { VanBanListDto } from '@/types/api'
import { LoadingState, ErrorState, EmptyState } from '@/components/ui'
import { Reveal } from '@/components/Reveal'
import { FileText } from 'lucide-react'

export function PublicDocumentsListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const namParam = searchParams.get('nam')
  const nam = namParam ? Number(namParam) : new Date().getFullYear()

  const { data: documents, isLoading, isError } = useQuery({
    queryKey: ['public-van-ban', nam],
    queryFn: () => vanBanService.getAll(nam),
    select: (res) => res.data,
  })

  return (
    <Reveal>
      <div className="animate-fade-up border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
          <nav className="flex items-center gap-2 text-body-sm text-text-muted">
            <Link to="/" className="hover:text-secondary">
              Trang chủ
            </Link>
            <span>/</span>
            <span className="font-medium text-secondary">Văn bản</span>
          </nav>
          <h1 className="mt-4 text-display text-text-primary sm:text-hero sm:leading-[1.15]">
            Văn bản &ndash; quy định
          </h1>
        </div>
      </div>

      <div className="bg-background">
        <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
          <div className="mb-4 rounded-md border border-border bg-surface p-4">
            <div className="max-w-xs">
              <label className="label">Năm ban hành</label>
              <input
                type="number"
                value={nam}
                onChange={(e) => setSearchParams({ nam: e.target.value })}
                className="input"
              />
            </div>
          </div>

          {isLoading ? (
            <LoadingState />
          ) : isError ? (
            <ErrorState message="Không thể tải văn bản." />
          ) : !documents || documents.length === 0 ? (
            <EmptyState icon={FileText} title="Chưa có văn bản nào" description="Không tìm thấy văn bản phù hợp với năm đã chọn." />
          ) : (
            <Reveal>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto rounded-md border border-border bg-surface sm:block">
                <table className="w-full text-left text-body-sm">
                  <thead className="bg-background text-caption uppercase tracking-wide text-text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Số hiệu</th>
                      <th className="px-4 py-3 font-medium">Trích yếu</th>
                      <th className="px-4 py-3 font-medium">Người ký</th>
                      <th className="px-4 py-3 font-medium">Ngày ban hành</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {documents.map((d: VanBanListDto) => (
                      <tr key={d.id} className="transition-colors duration-150 hover:bg-background">
                        <td className="px-4 py-3">
                          <Link to={`/van-ban/${d.id}`} className="font-medium text-secondary hover:underline">
                            {d.soHieuVanBan}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-text-primary">{d.trichYeuVanBan}</td>
                        <td className="px-4 py-3 text-text-secondary">{d.nguoiKy}</td>
                        <td className="px-4 py-3 text-text-secondary">
                          {new Date(d.ngayBanHanh).toLocaleDateString('vi-VN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 sm:hidden">
                {documents.map((d: VanBanListDto) => (
                  <Link
                    key={d.id}
                    to={`/van-ban/${d.id}`}
                    className="block rounded-md border border-border bg-surface p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-secondary hover:shadow-md"
                  >
                    <p className="text-body-sm font-medium text-secondary">{d.soHieuVanBan}</p>
                    <p className="mt-1 text-body-sm text-text-primary">{d.trichYeuVanBan}</p>
                    <p className="mt-2 text-caption text-text-muted">
                      {d.nguoiKy} · {new Date(d.ngayBanHanh).toLocaleDateString('vi-VN')}
                    </p>
                  </Link>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </Reveal>
  )
}
