import { NavLink, Link } from 'react-router-dom'
import { Landmark, Phone, Mail } from 'lucide-react'
import { Footer } from './Footer'

interface PublicLayoutProps {
  children: React.ReactNode
}

interface PublicNavItem {
  label: string
  path: string
}

// Nav items mirror the Figma reference's list where a real public route
// exists. Items with no matching public page ("Khoa học & Công nghệ",
// "Đề tài" — NhiemVu is internal-only, see docs/phase-5-figma-redesign-spec.md
// Non-goals; "Thông báo" — no distinct announcements entity, would duplicate
// "Tin tức") are intentionally omitted rather than pointed at a dead link.
const publicNavItems: PublicNavItem[] = [
  { label: 'Trang chủ', path: '/' },
  { label: 'Giới thiệu', path: '/gioi-thieu' },
  { label: 'Tin tức', path: '/tin-tuc' },
  { label: 'Văn bản', path: '/van-ban' },
  { label: 'Liên hệ', path: '/gioi-thieu' },
]

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="bg-primary-darkest text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-caption sm:px-8">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Phone size={12} strokeWidth={2} />
              Hotline: 024 3762 3456
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <Mail size={12} strokeWidth={2} />
              khcn@example.vn
            </span>
          </div>
          <div className="flex items-center gap-3 tracking-wide">
            <Link to="/gioi-thieu" className="hover:text-white/80">
              Liên hệ
            </Link>
            <span className="text-white/40">|</span>
            <span className="font-medium text-white">VN</span>
            <span className="text-white/40">/</span>
            <span className="text-white/70 hover:text-white">EN</span>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center gap-8 px-6 py-3 sm:px-8">
          <Link to="/" className="flex flex-shrink-0 items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
              <Landmark size={19} strokeWidth={2} />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-body font-semibold text-text-primary">Hệ thống Quản lý KHCN</p>
              <p className="truncate text-caption text-text-muted">Tổng công ty Đường sắt Việt Nam</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {publicNavItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `border-b-2 px-3 py-5 text-body-sm font-medium transition-colors ${
                    isActive
                      ? 'border-secondary text-secondary'
                      : 'border-transparent text-text-secondary hover:text-text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/login"
            className="ml-auto flex flex-shrink-0 items-center gap-1.5 rounded bg-secondary px-4 py-2 text-body-sm font-medium text-white transition-colors hover:bg-secondary-hover"
          >
            Đăng nhập
          </Link>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto border-t border-border px-4 py-1.5 md:hidden">
          {publicNavItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex-shrink-0 rounded px-2.5 py-1.5 text-body-sm font-medium transition-colors ${
                  isActive ? 'bg-secondary-light text-secondary' : 'text-text-secondary'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <Footer />
    </div>
  )
}
