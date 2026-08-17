import { useEffect, useRef, useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { Footer } from './Footer'

interface PublicLayoutProps {
  children: React.ReactNode
}

interface PublicNavItem {
  label: string
  path: string
  /** Hash-anchor links to a homepage section, not a distinct route — never shown as "active". */
  isAnchor?: boolean
  /** Reuses another item's real route (e.g. "Liên hệ" -> /gioi-thieu) — never shown as "active" so two nav items don't highlight simultaneously. */
  neverActive?: boolean
}

// Full nav list per the Figma reference. Every item maps to a real route —
// none are dead links. Where the reference implies a page that has no
// distinct backend entity yet, we honestly reuse the closest existing real
// destination rather than invent a new page:
//   - "Khoa học & Công nghệ" / "Đề tài" -> /khoa-hoc-cong-nghe, the public
//     NhiemVu listing page (both point at the same list — closely related
//     concepts in the reference nav)
// "Thông báo" (/thong-bao) and "Liên hệ" (/lien-he) are now real, distinct
// routes — Thông báo still reuses News (BaiViet) data honestly, since no
// distinct "Thông báo" backend entity exists, but it has its own page and
// caption explaining the reuse; Liên hệ shows real contact details sourced
// from Footer.tsx.
const publicNavItems: PublicNavItem[] = [
  { label: 'Trang chủ', path: '/' },
  { label: 'Giới thiệu', path: '/gioi-thieu' },
  { label: 'Khoa học & Công nghệ', path: '/khoa-hoc-cong-nghe' },
  { label: 'Đề tài', path: '/khoa-hoc-cong-nghe', neverActive: true },
  { label: 'Tin tức', path: '/tin-tuc' },
  { label: 'Văn bản', path: '/van-ban' },
  { label: 'Thông báo', path: '/thong-bao' },
  { label: 'Liên hệ', path: '/lien-he' },
]

const SCROLL_COMPACT_THRESHOLD = 48

export function PublicLayout({ children }: PublicLayoutProps) {
  const [isCompact, setIsCompact] = useState(false)
  const tickingRef = useRef(false)

  useEffect(() => {
    const handleScroll = () => {
      if (tickingRef.current) return
      tickingRef.current = true
      window.requestAnimationFrame(() => {
        setIsCompact(window.scrollY > SCROLL_COMPACT_THRESHOLD)
        tickingRef.current = false
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="bg-primary-darkest text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-caption sm:px-8">
          <div className="flex items-center gap-4">
            <span>Hotline: 024 3762 3456</span>
            <span className="hidden sm:inline">khcn@example.vn</span>
          </div>
          <div className="flex items-center gap-2 tracking-wide">
            <Link to="/lien-he" className="hover:text-white/80">
              Liên hệ
            </Link>
            <span className="font-medium text-white">VN</span>
            <span className="text-white/40">/</span>
            <span className="text-white/70 hover:text-white">EN</span>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div
          className={`mx-auto flex max-w-7xl items-center gap-8 px-6 transition-[padding] duration-200 ease-out sm:px-8 ${
            isCompact ? 'py-2' : 'py-3'
          }`}
        >
          <Link to="/" className="flex min-w-0 flex-1 items-center gap-3 md:flex-shrink-0">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary text-body font-bold text-white">
              K
            </div>
            <div className="hidden min-w-0 leading-tight sm:block lg:hidden xl:block">
              <p className="truncate text-body-sm font-bold uppercase tracking-wide text-text-primary">
                Hệ thống Quản lý
              </p>
              <p className="truncate text-body-sm font-bold uppercase tracking-wide text-text-primary">
                Khoa học &amp; Công nghệ
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {publicNavItems.map((item) =>
              item.isAnchor ? (
                <a
                  key={item.label}
                  href={item.path}
                  className="group relative px-3 py-5 text-body-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
                >
                  {item.label}
                  <span className="absolute inset-x-3 bottom-3 h-0.5 origin-left scale-x-0 bg-secondary transition-transform duration-200 ease-out group-hover:scale-x-100" />
                </a>
              ) : (
                <NavLink
                  key={item.label}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `group relative px-3 py-5 text-body-sm font-medium transition-colors ${
                      isActive && !item.neverActive
                        ? 'text-secondary'
                        : 'text-text-secondary hover:text-text-primary'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      <span
                        className={`absolute inset-x-3 bottom-3 h-0.5 origin-left bg-secondary transition-transform duration-200 ease-out group-hover:scale-x-100 ${
                          isActive && !item.neverActive ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </>
                  )}
                </NavLink>
              ),
            )}
          </nav>

          <Link
            to="/login"
            className="ml-auto flex flex-shrink-0 items-center gap-1.5 rounded bg-secondary px-4 py-2 text-body-sm font-medium text-white shadow-xs transition-all duration-150 ease-out hover:-translate-y-px hover:bg-secondary-hover hover:shadow-sm active:translate-y-0"
          >
            Đăng nhập
          </Link>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto border-t border-border px-4 py-1.5 lg:hidden">
          {publicNavItems.map((item) =>
            item.isAnchor ? (
              <a
                key={item.label}
                href={item.path}
                className="flex-shrink-0 rounded px-2.5 py-1.5 text-body-sm font-medium text-text-secondary"
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.label}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex-shrink-0 rounded px-2.5 py-1.5 text-body-sm font-medium transition-colors ${
                    isActive && !item.neverActive ? 'bg-secondary-light text-secondary' : 'text-text-secondary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ),
          )}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <Footer />
    </div>
  )
}
