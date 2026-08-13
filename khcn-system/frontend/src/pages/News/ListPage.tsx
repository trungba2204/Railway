import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Plus, Newspaper } from 'lucide-react'
import { baiVietService } from '@/services/api'
import type { BaiVietListDto } from '@/types/api'
import { PageHeader, StatusBadge, EmptyState, ErrorState, Table, Button } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'

const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  NHAP: { label: 'Nháp', tone: 'neutral' },
  CHO_DUYET: { label: 'Chờ duyệt', tone: 'warning' },
  DA_DANG: { label: 'Đã đăng', tone: 'success' },
  TU_CHOI: { label: 'Bị từ chối', tone: 'danger' },
}

export function NewsListPage() {
  const navigate = useNavigate()
  const [danhMucId, setDanhMucId] = useState<string>('')

  const { data: categories = [] } = useQuery({
    queryKey: ['bai-viet-danh-muc'],
    queryFn: () => baiVietService.getCategories(),
    select: (res) => res.data,
  })

  const { data: articles, isLoading, isError } = useQuery({
    queryKey: ['bai-viet', danhMucId],
    queryFn: () => baiVietService.getAll(danhMucId ? Number(danhMucId) : undefined),
    select: (res) => res.data,
  })

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader
        title="Tin tức"
        description="Thông báo và hoạt động của đơn vị"
        action={
          <Button onClick={() => navigate('/tin-tuc/tao-moi')}>
            <Plus size={15} />
            Viết bài
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="card h-fit p-3">
          <p className="mb-2 px-2 text-label uppercase tracking-wide text-text-muted">Danh mục</p>
          <button
            onClick={() => setDanhMucId('')}
            className={`block w-full rounded px-2.5 py-1.5 text-left text-body-sm transition-colors ${
              danhMucId === '' ? 'bg-primary-light font-medium text-primary' : 'text-text-secondary hover:bg-background'
            }`}
          >
            Tất cả
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setDanhMucId(String(c.id))}
              className={`block w-full rounded px-2.5 py-1.5 text-left text-body-sm transition-colors ${
                danhMucId === String(c.id) ? 'bg-primary-light font-medium text-primary' : 'text-text-secondary hover:bg-background'
              }`}
            >
              {c.ten}
            </button>
          ))}
        </aside>

        {isError ? (
          <ErrorState />
        ) : (
          <Table
            columns={[
              { key: 'tieuDe', header: 'Tiêu đề', render: (a: BaiVietListDto) => a.tieuDe },
              { key: 'danhMuc', header: 'Danh mục', render: (a: BaiVietListDto) => a.danhMucTen || '—' },
              {
                key: 'status',
                header: 'Trạng thái',
                render: (a: BaiVietListDto) => {
                  const meta = statusMeta[a.trangThai] ?? { label: a.trangThai, tone: 'neutral' as BadgeTone }
                  return <StatusBadge label={meta.label} tone={meta.tone} />
                },
              },
              {
                key: 'ngayDang',
                header: 'Ngày đăng',
                render: (a: BaiVietListDto) => (a.ngayDang ? new Date(a.ngayDang).toLocaleDateString('vi-VN') : '—'),
              },
            ]}
            rows={articles ?? []}
            rowKey={(a) => a.id}
            onRowClick={(a) => navigate(`/tin-tuc/${a.id}`)}
            page={1}
            pageSize={Math.max(articles?.length ?? 1, 1)}
            totalCount={articles?.length ?? 0}
            onPageChange={() => {}}
            loading={isLoading}
            empty={
              <EmptyState
                icon={Newspaper}
                title="Chưa có tin tức nào"
                description="Chưa có bài viết nào trong danh mục này."
                action={
                  <Button size="sm" onClick={() => navigate('/tin-tuc/tao-moi')}>
                    <Plus size={14} />
                    Viết bài mới
                  </Button>
                }
              />
            }
          />
        )}
      </div>
    </div>
  )
}
