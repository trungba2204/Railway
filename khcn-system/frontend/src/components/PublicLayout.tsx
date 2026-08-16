import { NavLink, Link } from 'react-router-dom'
import { Landmark, LogIn } from 'lucide-react'
import { Footer } from './Footer'

interface PublicLayoutProps {
  children: React.ReactNode
}

interface PublicNavItem {
  label: string
  path: string
}

const publicNavItems: PublicNavItem[] = [
  { label: 'Trang chủ', path: '/' },
  { label: 'Tin tức', path: '/tin-tuc' },
  { label: 'Giới thiệu', path: '/gioi-thieu' },
]

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="bg-primary text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-caption sm:px-8">
          <span className="tracking-wide">Tổng công ty Đường sắt Việt Nam</span>
          <span className="hidden text-primary-100 sm:inline">Cổng thông tin công khai</span>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center gap-8 px-6 py-3 sm:px-8">
          <Link to="/" className="flex flex-shrink-0 items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-primary text-white">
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
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `border-b-2 px-3 py-5 text-body-sm font-medium transition-colors ${
                    isActive
                      ? 'border-primary text-primary'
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
            className="ml-auto flex flex-shrink-0 items-center gap-1.5 rounded px-2.5 py-1.5 text-body-sm font-medium text-text-secondary transition-colors hover:bg-background hover:text-primary"
          >
            <LogIn size={16} strokeWidth={2} />
            <span>Đăng nhập nội bộ</span>
          </Link>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto border-t border-border px-4 py-1.5 md:hidden">
          {publicNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex-shrink-0 rounded px-2.5 py-1.5 text-body-sm font-medium transition-colors ${
                  isActive ? 'bg-primary-light text-primary' : 'text-text-secondary'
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
