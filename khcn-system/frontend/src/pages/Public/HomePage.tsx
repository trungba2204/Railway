import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { baiVietService, vanBanService, nhiemVuService } from '@/services/api'
import { LoadingState, ErrorState, EmptyState, StatusBadge } from '@/components/ui'
import type { BadgeTone } from '@/components/ui'
import type { NhiemVuListDto } from '@/types/api'
import { useInView } from '@/hooks/useInView'
import {
  Newspaper,
  FileText,
  CalendarDays,
  HelpCircle,
  Landmark,
  Search,
  ArrowRight,
  Check,
  FileBadge,
} from 'lucide-react'

// Reusable "reveal on first view" wrapper. Content is visible by default
// (opacity-100) and only gets a translate/opacity head-start once JS has
// attached the observer and the section hasn't yet entered the viewport —
// so if IntersectionObserver never fires (unsupported browser, JS error),
// the section is simply shown, never permanently hidden.
function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.15)
  return (
    <div
      ref={ref}
      className={`${inView ? 'animate-fade-up' : 'opacity-0 translate-y-6'} ${className}`}
    >
      {children}
    </div>
  )
}

// Same status label/tone mapping used on the internal and public task
// pages — DE_XUAT omitted since anonymous callers never receive it.
const taskStatusMeta: Record<string, { label: string; tone: BadgeTone }> = {
  DANG_THUC_HIEN: { label: 'Đang thực hiện', tone: 'info' },
  DA_NGHIEM_THU_TCT: { label: 'Đã nghiệm thu', tone: 'success' },
  HOAN_THANH: { label: 'Hoàn thành', tone: 'success' },
  KHONG_HOAN_THANH_CHU_QUAN: { label: 'Không hoàn thành (chủ quan)', tone: 'danger' },
  KHONG_HOAN_THANH_KHACH_QUAN: { label: 'Không hoàn thành (khách quan)', tone: 'warning' },
  HUY: { label: 'Hủy', tone: 'danger' },
}

// Quick-link icon grid — real navigation targets only (see
// docs/phase-5-figma-redesign-spec.md Non-goals: no fake "Cơ sở dữ liệu" /
// "Thông báo" entity links). 5 honest destinations; a 6th was not added
// because no further public route exists without duplicating one above.
const quickLinks = [
  { label: 'Tin tức', desc: 'Hoạt động KHCN mới nhất', to: '/tin-tuc', icon: Newspaper },
  { label: 'Văn bản', desc: 'Văn bản, quy định đã ban hành', to: '/van-ban', icon: FileText },
  { label: 'Lịch công tác', desc: 'Lịch sự kiện, hội nghị', to: '/lich-cong-tac', icon: CalendarDays },
  { label: 'Hỏi đáp chính sách', desc: 'Giải đáp thắc mắc chính sách', to: '/hoi-dap-chinh-sach', icon: HelpCircle },
  { label: 'Giới thiệu', desc: 'Về hệ thống & đơn vị', to: '/gioi-thieu', icon: Landmark },
]

function formatDate(value: string | null): string {
  if (!value) return ''
  return new Date(value).toLocaleDateString('vi-VN')
}

function formatDayMonth(value: string | null): { day: string; month: string } {
  if (!value) return { day: '--', month: '' }
  const d = new Date(value)
  return { day: String(d.getDate()).padStart(2, '0'), month: `Th${d.getMonth() + 1}` }
}

export function HomePage() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')

  const {
    data: articles,
    isLoading: articlesLoading,
    isError: articlesError,
  } = useQuery({
    queryKey: ['public-bai-viet-home'],
    queryFn: () => baiVietService.getAll(),
    select: (res) => res.data,
  })

  const {
    data: documents,
    isLoading: documentsLoading,
    isError: documentsError,
  } = useQuery({
    queryKey: ['public-van-ban-home'],
    queryFn: () => vanBanService.getAll(),
    select: (res) => res.data,
  })

  // Real counts for the hero stat row (no fabricated numbers). A third
  // stat (years of operation) would require a founding-date fact not
  // present anywhere in the data model, so only two real counters are
  // shown rather than inventing a third.
  const stats = [
    { value: articles?.length, label: 'Tin tức đã đăng' },
    { value: documents?.length, label: 'Văn bản đã ban hành' },
  ]

  const {
    data: tasks,
    isLoading: tasksLoading,
    isError: tasksError,
  } = useQuery({
    queryKey: ['public-nhiem-vu-home'],
    queryFn: () => nhiemVuService.getAll(),
    select: (res) => res.data as NhiemVuListDto[],
  })
  const featuredTasks = tasks?.slice(0, 3) ?? []

  const featuredArticle = articles?.[0]
  const listArticles = articles?.slice(1, 5) ?? []
  const recentDocuments = documents?.slice(0, 5) ?? []
  const announcementItems = articles?.slice(0, 3) ?? []

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = searchTerm.trim()
    if (q) navigate(`/tim-kiem?q=${encodeURIComponent(q)}`)
  }

  return (
    <div>
      {/* Hero — deep navy gradient plus two CSS-only depth layers: a very
          faint grid texture (inline SVG data-URI, technical/scientific
          feel) and a thin diagonal accent line. Both are decoration only,
          low-opacity, and never the focal point. */}
      <section
        className="relative overflow-hidden bg-primary"
        style={{
          backgroundImage:
            'radial-gradient(circle at 85% 20%, rgba(47,95,168,0.55), transparent 55%), linear-gradient(115deg, #0A1B33 0%, #0B2545 55%, #16386B 100%)',
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cpath d='M64 0H0V64' fill='none' stroke='%23FFFFFF' stroke-width='1'/%3E%3C/svg%3E\")",
          }}
        />
        <div
          className="pointer-events-none absolute -top-24 right-[-10%] h-[420px] w-[420px] rounded-full opacity-40 blur-3xl"
          style={{ backgroundColor: 'rgba(22,119,210,0.35)' }}
        />
        <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        <div className="relative mx-auto max-w-7xl px-6 pb-8 pt-20 sm:px-8 sm:pt-28">
          <p
            className="flex items-center gap-2 text-label uppercase tracking-widest text-white/70 animate-fade-up"
            style={{ animationDelay: '0ms' }}
          >
            <span className="h-px w-6 bg-secondary" />
            Khoa học &amp; Công nghệ
          </p>
          <h1
            className="mt-5 max-w-2xl text-[2.75rem] font-bold leading-[1.15] text-white sm:text-[3.5rem] sm:leading-[1.15] animate-fade-up"
            style={{ animationDelay: '90ms' }}
          >
            Kết nối tri thức.
            <br />
            Thúc đẩy đổi mới.
            <br />
            Phát triển bền vững.
          </h1>
          <p
            className="mt-6 max-w-xl text-body text-white/75 animate-fade-up"
            style={{ animationDelay: '180ms' }}
          >
            Cổng thông tin công khai về hoạt động khoa học, công nghệ và các văn bản, tin tức của Tổng công ty Đường
            sắt Việt Nam.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 animate-fade-up" style={{ animationDelay: '270ms' }}>
            <Link
              to="/tin-tuc"
              className="rounded bg-secondary px-5 py-2.5 text-body-sm font-medium text-white shadow-xs transition-all duration-150 ease-out hover:-translate-y-px hover:bg-secondary-hover hover:shadow-sm active:translate-y-0"
            >
              Khám phá hoạt động KHCN
            </Link>
            <Link
              to="/van-ban"
              className="rounded border border-white/50 px-5 py-2.5 text-body-sm font-medium text-white transition-all duration-150 ease-out hover:-translate-y-px hover:bg-white/10 active:translate-y-0"
            >
              Tra cứu văn bản
            </Link>
          </div>

          {(stats[0].value !== undefined || stats[1].value !== undefined) && (
            <div
              className="mt-12 grid max-w-md grid-cols-2 gap-8 border-t border-white/15 pt-6 animate-fade-up"
              style={{ animationDelay: '360ms' }}
            >
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="text-display text-white">{s.value ?? '—'}</p>
                  <p className="mt-1 text-caption text-white/60">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick-link card */}
        <div
          className="relative mx-auto max-w-7xl px-6 pb-14 sm:px-8 animate-fade-up"
          style={{ animationDelay: '460ms' }}
        >
          <div className="relative grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-surface shadow-modal [&>a]:border-b [&>a]:border-r [&>a]:border-border sm:grid-cols-3">
            {quickLinks.map((q) => (
              <Link
                key={q.label}
                to={q.to}
                className="flex flex-col gap-2 bg-surface px-5 py-6 transition-colors hover:bg-secondary-light"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-light text-secondary">
                  <q.icon size={18} strokeWidth={2} />
                </span>
                <span className="text-body-sm font-semibold text-text-primary">{q.label}</span>
                <span className="text-caption text-text-muted">{q.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Tin tức & hoạt động */}
      <section className="bg-background">
        <Reveal className="mx-auto max-w-7xl px-6 py-14 sm:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-label uppercase tracking-wide text-secondary">Cập nhật</p>
              <h2 className="mt-1 text-display text-text-primary">Tin tức &amp; hoạt động</h2>
            </div>
            <Link to="/tin-tuc" className="flex items-center gap-1 text-body-sm font-medium text-secondary hover:underline">
              Xem tất cả tin tức <ArrowRight size={14} strokeWidth={2} />
            </Link>
          </div>

          {articlesLoading ? (
            <LoadingState />
          ) : articlesError ? (
            <ErrorState message="Không thể tải tin tức." />
          ) : !articles || articles.length === 0 ? (
            <EmptyState icon={Newspaper} title="Chưa có tin tức nào được đăng" />
          ) : (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
              {featuredArticle && (
                <Link
                  to={`/tin-tuc/${featuredArticle.id}`}
                  className="group rounded-lg border border-transparent p-3 -m-3 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-secondary/30 hover:shadow-sm lg:col-span-3"
                >
                  <div className="flex h-56 items-center justify-center overflow-hidden rounded-lg bg-primary-light text-primary/40 sm:h-72">
                    <Newspaper size={48} strokeWidth={1.5} />
                  </div>
                  <span className="mt-5 inline-block rounded bg-secondary-light px-2 py-0.5 text-caption font-medium uppercase tracking-wide text-secondary">
                    {featuredArticle.danhMucTen ?? 'Tin tức'}
                  </span>
                  <h3 className="mt-3 text-[1.75rem] font-bold leading-tight text-text-primary transition-colors group-hover:text-secondary">
                    {featuredArticle.tieuDe}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-body text-text-secondary">{featuredArticle.tomTat}</p>
                  <span className="mt-3 flex items-center gap-1 text-body-sm font-medium text-secondary">
                    {featuredArticle.ngayDang && (
                      <span className="text-caption text-text-muted">{formatDate(featuredArticle.ngayDang)}</span>
                    )}
                    <span className="ml-auto inline-flex items-center gap-1">
                      Xem chi tiết
                      <ArrowRight size={14} strokeWidth={2} className="transition-transform duration-200 ease-out group-hover:translate-x-1" />
                    </span>
                  </span>
                </Link>
              )}

              <div className="divide-y divide-border rounded-lg border border-border bg-surface lg:col-span-2">
                {listArticles.length === 0 ? (
                  <p className="p-4 text-body-sm text-text-muted">Chưa có thêm tin tức khác.</p>
                ) : (
                  listArticles.map((a) => (
                    <Link
                      key={a.id}
                      to={`/tin-tuc/${a.id}`}
                      className="group block px-4 py-3.5 transition-colors duration-150 ease-out hover:bg-secondary-light/40"
                    >
                      <p className="flex items-center gap-1.5 text-caption font-medium uppercase tracking-wide text-secondary">
                        <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                        Tin tức
                      </p>
                      <p className="mt-1 text-body-sm font-semibold text-text-primary transition-colors group-hover:text-secondary">
                        {a.tieuDe}
                      </p>
                      {a.ngayDang && <p className="mt-1 text-caption text-text-muted">{formatDate(a.ngayDang)}</p>}
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </Reveal>
      </section>

      {/* Nhiệm vụ khoa học & công nghệ — backed by the real public
          GET /api/nhiem-vu endpoint (anonymous-reachable, DE_XUAT hidden,
          tongKinhPhi redacted server-side). */}
      <section id="nhiem-vu-khcn" className="scroll-mt-20 bg-surface">
        <Reveal className="mx-auto max-w-7xl px-6 py-14 sm:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-label uppercase tracking-wide text-secondary">Nghiên cứu</p>
              <h2 className="mt-1 text-display text-text-primary">Nhiệm vụ khoa học &amp; công nghệ</h2>
            </div>
            <Link
              to="/khoa-hoc-cong-nghe"
              className="flex items-center gap-1 text-body-sm font-medium text-secondary hover:underline"
            >
              Xem tất cả nhiệm vụ <ArrowRight size={14} strokeWidth={2} />
            </Link>
          </div>

          {tasksLoading ? (
            <LoadingState />
          ) : tasksError ? (
            <ErrorState message="Không thể tải nhiệm vụ khoa học & công nghệ." />
          ) : featuredTasks.length === 0 ? (
            <EmptyState icon={FileBadge} title="Chưa có nhiệm vụ nào được công bố" />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredTasks.map((nv) => {
                const meta = taskStatusMeta[nv.trangThai] ?? { label: nv.trangThai, tone: 'neutral' as BadgeTone }
                return (
                  <Link
                    key={nv.id}
                    to={`/khoa-hoc-cong-nghe/${nv.id}`}
                    className="group flex flex-col rounded-md border border-border bg-background p-6 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-secondary hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-caption font-medium uppercase tracking-wide text-text-muted">
                        {nv.maNhiemVu || '—'}
                      </span>
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </div>
                    <h3 className="mt-3 line-clamp-2 text-h2 text-text-primary transition-colors group-hover:text-secondary">
                      {nv.tenNhiemVu}
                    </h3>
                    <p className="mt-2 text-body-sm text-text-secondary">{nv.donViChuTriTen ?? '—'}</p>
                  </Link>
                )
              })}
            </div>
          )}
        </Reveal>
      </section>

      {/* Cổng tra cứu */}
      <section className="bg-secondary-light">
        <Reveal className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-14 sm:px-8 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="text-label uppercase tracking-wide text-secondary">Tra cứu</p>
            <h2 className="mt-1 text-display text-text-primary">Tra cứu văn bản &amp; tin tức</h2>
            <p className="mt-3 max-w-md text-body text-text-secondary">
              Tìm kiếm nhanh trong toàn bộ tin tức và văn bản đã công bố trên hệ thống.
            </p>
            <blockquote className="mt-6 max-w-md border-l-2 border-secondary bg-white/60 py-2 pl-4 text-body-sm italic text-text-secondary">
              Kết quả tìm kiếm chỉ hiển thị nội dung đã được công khai, không bao gồm dữ liệu nội bộ.
            </blockquote>
          </div>

          <div className="card p-6 lg:col-span-3">
            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-4">
              <p className="text-label font-semibold uppercase tracking-wide text-text-muted">Từ khóa tra cứu</p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Nhập từ khóa tin tức, văn bản..."
                  className="w-full rounded border border-border px-3 py-2.5 text-body-sm text-text-primary outline-none transition-all duration-150 ease-out focus:border-secondary-accent focus:ring-2 focus:ring-secondary-accent/30"
                />
                <button
                  type="submit"
                  aria-label="Tìm kiếm"
                  className="flex flex-shrink-0 items-center justify-center rounded bg-secondary px-4 py-2.5 text-white shadow-xs transition-all duration-150 ease-out hover:-translate-y-px hover:bg-secondary-hover hover:shadow-sm active:translate-y-0"
                >
                  <Search size={18} strokeWidth={2} />
                </button>
              </div>
              <button
                type="submit"
                className="w-full rounded bg-secondary px-4 py-2.5 text-center text-body-sm font-medium text-white shadow-xs transition-all duration-150 ease-out hover:-translate-y-px hover:bg-secondary-hover hover:shadow-sm active:translate-y-0"
              >
                Tìm kiếm →
              </button>
            </form>
          </div>
        </Reveal>
      </section>

      {/* Văn bản – quy định / Thông báo mới */}
      <section className="bg-surface">
        <Reveal className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-14 sm:px-8 lg:grid-cols-2">
          <div>
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="text-label uppercase tracking-wide text-secondary">Tài liệu</p>
                <h2 className="mt-1 text-h1 text-text-primary">Văn bản – quy định</h2>
              </div>
              <Link to="/van-ban" className="flex items-center gap-1 text-body-sm font-medium text-secondary hover:underline">
                Kho văn bản <ArrowRight size={14} strokeWidth={2} />
              </Link>
            </div>

            {documentsLoading ? (
              <LoadingState />
            ) : documentsError ? (
              <ErrorState message="Không thể tải văn bản." />
            ) : recentDocuments.length === 0 ? (
              <EmptyState icon={FileText} title="Chưa có văn bản nào được ban hành" />
            ) : (
              <div className="divide-y divide-border">
                {recentDocuments.map((v) => (
                  <Link
                    key={v.id}
                    to={`/van-ban/${v.id}`}
                    className="group flex items-center gap-3 rounded-md px-2 py-4 -mx-2 transition-all duration-200 ease-out first:pt-4 hover:-translate-y-0.5 hover:bg-secondary-light/40"
                  >
                    <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded bg-secondary-light text-secondary">
                      <FileText size={16} strokeWidth={2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body-sm font-semibold text-text-primary transition-colors group-hover:text-secondary">
                        {v.trichYeuVanBan}
                      </p>
                      <p className="truncate text-caption text-text-muted">
                        {v.soHieuVanBan} · {formatDate(v.ngayBanHanh)}
                      </p>
                    </div>
                    <ArrowRight
                      size={14}
                      strokeWidth={2}
                      className="flex-shrink-0 text-text-muted transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:text-secondary"
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="text-label uppercase tracking-wide text-secondary">Cập nhật</p>
                <h2 className="mt-1 text-h1 text-text-primary">Thông báo mới</h2>
              </div>
              <Link to="/tin-tuc" className="flex items-center gap-1 text-body-sm font-medium text-secondary hover:underline">
                Xem tất cả <ArrowRight size={14} strokeWidth={2} />
              </Link>
            </div>
            <p className="-mt-4 mb-4 text-caption text-text-muted">
              Hiển thị các tin tức mới nhất — hệ thống hiện chưa có loại nội dung "thông báo" riêng biệt.
            </p>

            {articlesLoading ? (
              <LoadingState />
            ) : articlesError ? (
              <ErrorState message="Không thể tải thông báo." />
            ) : announcementItems.length === 0 ? (
              <EmptyState icon={Newspaper} title="Chưa có thông báo nào" />
            ) : (
              <div className="space-y-3">
                {announcementItems.map((a, idx) => {
                  const { day, month } = formatDayMonth(a.ngayDang)
                  return (
                    <Link
                      key={a.id}
                      to={`/tin-tuc/${a.id}`}
                      className={`group flex items-center gap-3 rounded border border-border bg-surface p-3 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-secondary hover:shadow-sm ${
                        idx === 0 ? 'border-l-4 border-l-secondary' : ''
                      }`}
                    >
                      <div className="flex h-12 w-12 flex-shrink-0 flex-col items-center justify-center rounded bg-secondary-light text-secondary">
                        <span className="text-h3 leading-none">{day}</span>
                        <span className="text-[10px] font-medium uppercase leading-none">{month}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-body-sm font-semibold text-text-primary transition-colors group-hover:text-secondary">
                          {a.tieuDe}
                        </p>
                        <p className="truncate text-caption text-text-muted">{a.danhMucTen ?? 'Tin tức'}</p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </Reveal>
      </section>

      {/* Về hệ thống */}
      <section className="bg-primary">
        <Reveal className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-16 sm:px-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="flex items-center gap-2 text-label uppercase tracking-widest text-white/70">
              <span className="h-px w-6 bg-secondary" />
              Về chúng tôi
            </p>
            <h2 className="mt-3 text-display text-white">Về hệ thống</h2>
            <p className="mt-3 max-w-md text-body text-white/75">
              Hệ thống Quản lý Khoa học &amp; Công nghệ giúp số hóa toàn bộ quy trình quản lý nhiệm vụ nghiên cứu, văn
              bản và hoạt động KHCN của Tổng công ty Đường sắt Việt Nam.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {[
                'Quản lý nhiệm vụ nghiên cứu tập trung',
                'Quy trình phê duyệt văn bản minh bạch',
                'Tra cứu tin tức, văn bản công khai',
                'Kết nối các đơn vị trong toàn ngành',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-secondary text-white">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span className="text-body-sm text-white/85">{item}</span>
                </div>
              ))}
            </div>
            <Link
              to="/gioi-thieu"
              className="mt-7 inline-flex items-center gap-1.5 rounded border border-white/50 px-5 py-2.5 text-body-sm font-medium text-white transition-all duration-150 ease-out hover:-translate-y-px hover:bg-white/10 active:translate-y-0"
            >
              Tìm hiểu thêm <ArrowRight size={14} strokeWidth={2} />
            </Link>
          </div>

          <div
            className="relative h-64 overflow-hidden rounded-lg lg:h-80"
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(47,95,168,0.35), rgba(255,255,255,0.05)), linear-gradient(45deg, #0A1B33, #16386B)',
            }}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.08]"
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cpath d='M64 0H0V64' fill='none' stroke='%23FFFFFF' stroke-width='1'/%3E%3C/svg%3E\")",
              }}
            />
          </div>
        </Reveal>
      </section>

      {/* Final CTA */}
      <section className="bg-background">
        <Reveal className="mx-auto max-w-3xl px-6 py-16 text-center sm:px-8">
          <p className="text-label uppercase tracking-wide text-secondary">Bắt đầu ngay</p>
          <h2 className="mt-2 text-display text-text-primary">Kết nối tri thức – kiến tạo tương lai</h2>
          <p className="mx-auto mt-3 max-w-xl text-body text-text-secondary">
            Khám phá kho tin tức, văn bản và hoạt động khoa học &amp; công nghệ của Tổng công ty Đường sắt Việt Nam.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/van-ban"
              className="rounded bg-secondary px-5 py-2.5 text-body-sm font-medium text-white shadow-xs transition-all duration-150 ease-out hover:-translate-y-px hover:bg-secondary-hover hover:shadow-sm active:translate-y-0"
            >
              Tra cứu văn bản
            </Link>
            <Link
              to="/login"
              className="rounded border border-border px-5 py-2.5 text-body-sm font-medium text-text-primary transition-all duration-150 ease-out hover:-translate-y-px hover:border-secondary hover:text-secondary active:translate-y-0"
            >
              Đăng nhập nội bộ
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
