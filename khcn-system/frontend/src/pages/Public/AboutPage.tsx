import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/Reveal'

// Card content mirrors the Figma reference's "Giới thiệu" page structure.
// No backend content-management entity exists yet for About-page copy (see
// docs/phase-5-figma-redesign-spec.md — the About page was always scoped as
// a static placeholder, A1), so this is static editorial copy describing
// the real, existing public sections (News, Documents) — not fabricated
// business data like article/document records would be.
const infoCards = [
  {
    title: 'Thông tin cập nhật mới nhất',
    description: 'Tin tức, hoạt động khoa học & công nghệ được cập nhật liên tục trên hệ thống.',
    to: '/tin-tuc',
  },
  {
    title: 'Văn bản, quy định liên quan',
    description: 'Tra cứu văn bản, quyết định, quy định đã được ban hành và công bố công khai.',
    to: '/van-ban',
  },
  {
    title: 'Lịch công tác & sự kiện',
    description: 'Theo dõi lịch công tác, hội nghị, sự kiện khoa học & công nghệ sắp diễn ra.',
    to: '/lich-cong-tac',
  },
]

export function AboutPage() {
  return (
    <Reveal>
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
          <nav className="flex items-center gap-2 text-body-sm text-text-muted">
            <Link to="/" className="hover:text-secondary">
              Trang chủ
            </Link>
            <span>/</span>
            <span className="font-medium text-secondary">Giới thiệu</span>
          </nav>
          <h1 className="mt-4 text-display text-text-primary sm:text-hero sm:leading-[1.15]">
            Về hệ thống Khoa học &amp; Công nghệ
          </h1>
        </div>
      </div>

      <div className="bg-background">
        <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
          <p className="max-w-2xl text-body text-text-secondary">
            Hệ thống là nền tảng quản lý tập trung, phục vụ công khai thông tin và kết nối các đơn vị, cán bộ trong
            hoạt động khoa học, công nghệ của Tổng công ty Đường sắt Việt Nam.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {infoCards.map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className="group flex flex-col rounded-md border border-border bg-surface p-6 transition-all duration-200 ease-out hover:-translate-y-1 hover:border-secondary hover:shadow-sm"
              >
                <span className="inline-block w-fit rounded bg-secondary-light px-2 py-0.5 text-caption font-medium uppercase tracking-wide text-secondary">
                  Giới thiệu
                </span>
                <h3 className="mt-3 text-h2 text-text-primary">{card.title}</h3>
                <p className="mt-2 flex-1 text-body-sm text-text-secondary">{card.description}</p>
                <span className="mt-4 flex items-center gap-1 text-body-sm font-medium text-secondary">
                  Xem chi tiết <ArrowRight size={14} strokeWidth={2} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  )
}
