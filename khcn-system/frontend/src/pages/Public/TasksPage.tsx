import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { nhiemVuService } from '@/services/api'
import type { NhiemVuListDto } from '@/types/api'
import { LoadingState, ErrorState, EmptyState, StatusBadge } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'
import { FileBadge } from 'lucide-react'
import { Reveal } from '@/components/Reveal'

// Real, publicly-visible statuses only — DE_XUAT is authenticated-only and
// is never returned to anonymous callers by the API, so it is intentionally
// excluded here (an "Đề xuất" tab would always be empty/misleading).
const statusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  DANG_THUC_HIEN: { label: 'Đang thực hiện', tone: 'info' },
  DA_NGHIEM_THU_TCT: { label: 'Đã nghiệm thu', tone: 'success' },
  HOAN_THANH: { label: 'Hoàn thành', tone: 'success' },
  KHONG_HOAN_THANH_CHU_QUAN: { label: 'Không hoàn thành (chủ quan)', tone: 'danger' },
  KHONG_HOAN_THANH_KHACH_QUAN: { label: 'Không hoàn thành (khách quan)', tone: 'warning' },
  HUY: { label: 'Hủy', tone: 'danger' },
}

const statusTabs = [{ value: '', label: 'Tất cả' }, ...Object.entries(statusMeta).map(([value, m]) => ({ value, label: m.label }))]

function formatDate(value?: string | null): string {
  if (!value) return ''
  return new Date(value).toLocaleDateString('vi-VN')
}

export function TasksPage() {
  const [status, setStatus] = useState('')

  const { data: tasks, isLoading, isError } = useQuery({
    queryKey: ['public-nhiem-vu', status],
    queryFn: () => nhiemVuService.getAll(undefined, status || undefined),
    select: (res) => res.data as NhiemVuListDto[],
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
            <span className="font-medium text-secondary">Khoa học &amp; Công nghệ</span>
          </nav>
          <h1 className="mt-4 text-display text-text-primary sm:text-hero sm:leading-[1.15]">
            Nhiệm vụ khoa học &amp; công nghệ
          </h1>
        </div>
      </div>

      <div className="bg-background">
        <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
          <div className="mb-8 flex flex-wrap items-center gap-2">
            {statusTabs.map((tab) => (
              <button
                key={tab.value || 'all'}
                onClick={() => setStatus(tab.value)}
                className={`rounded px-3 py-1.5 text-body-sm font-medium transition-colors ${
                  status === tab.value
                    ? 'bg-secondary text-white'
                    : 'border border-border bg-surface text-text-secondary hover:border-secondary hover:text-secondary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {isLoading ? (
            <LoadingState />
          ) : isError ? (
            <ErrorState message="Không thể tải danh sách nhiệm vụ." />
          ) : !tasks || tasks.length === 0 ? (
            <EmptyState icon={FileBadge} title="Chưa có nhiệm vụ nào phù hợp" />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {tasks.map((nv) => {
                const meta = statusMeta[nv.trangThai] ?? { label: nv.trangThai, tone: 'neutral' as BadgeTone }
                const hasRange = !!nv.ngayBatDau && !!nv.ngayKetThuc
                return (
                  <Link
                    key={nv.id}
                    to={`/khoa-hoc-cong-nghe/${nv.id}`}
                    className="group flex flex-col rounded-md border border-border bg-surface p-6 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-secondary hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-caption font-medium uppercase tracking-wide text-text-muted">
                        {nv.maNhiemVu || '—'}
                      </span>
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </div>
                    <h3 className="mt-3 line-clamp-2 text-h2 text-text-primary">{nv.tenNhiemVu}</h3>
                    <dl className="mt-4 space-y-1.5 text-body-sm">
                      <div className="flex gap-1.5">
                        <dt className="flex-shrink-0 text-text-muted">Chủ nhiệm:</dt>
                        <dd className="truncate text-text-secondary">{nv.chuNhiemHoTen ?? '—'}</dd>
                      </div>
                      <div className="flex gap-1.5">
                        <dt className="flex-shrink-0 text-text-muted">Đơn vị:</dt>
                        <dd className="truncate text-text-secondary">{nv.donViChuTriTen ?? '—'}</dd>
                      </div>
                      <div className="flex gap-1.5">
                        <dt className="flex-shrink-0 text-text-muted">Lĩnh vực:</dt>
                        <dd className="truncate text-text-secondary">{nv.linhVucTen ?? '—'}</dd>
                      </div>
                      {hasRange && (
                        <div className="flex gap-1.5">
                          <dt className="flex-shrink-0 text-text-muted">Thời gian:</dt>
                          <dd className="truncate text-text-secondary">
                            {formatDate(nv.ngayBatDau)} – {formatDate(nv.ngayKetThuc)}
                          </dd>
                        </div>
                      )}
                    </dl>
                    <span className="mt-4 flex items-center gap-1 text-body-sm font-medium text-secondary">
                      Xem chi tiết →
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </Reveal>
  )
}
