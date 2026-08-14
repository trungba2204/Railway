import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { LayoutDashboard, ClipboardList, Users2, LogOut, Landmark, Newspaper, FileText, CalendarDays, MessageCircleQuestion, ShieldCheck, Images } from 'lucide-react';
import { Footer } from './Footer';
import { SearchBox } from './ui';

interface LayoutProps {
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
}

const navItems: NavItem[] = [
  { label: 'Trang chủ', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Tin tức', path: '/tin-tuc', icon: Newspaper },
  { label: 'Văn bản', path: '/van-ban', icon: FileText },
  { label: 'Lịch công tác', path: '/lich-cong-tac', icon: CalendarDays },
  { label: 'Hỏi đáp chính sách', path: '/hoi-dap-chinh-sach', icon: MessageCircleQuestion },
  { label: 'Thư viện', path: '/thu-vien', icon: Images },
  { label: 'Quản trị', path: '/quan-tri', icon: ShieldCheck },
  { label: 'Nhiệm vụ KHCN', path: '/nhiem-vu', icon: ClipboardList },
  { label: 'Hội đồng khoa học', path: '/hoi-dong', icon: Users2 },
];

export function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Utility bar — institutional identifier, not decorative */}
      <div className="bg-primary text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-caption sm:px-8">
          <span className="tracking-wide">Tổng công ty Đường sắt Việt Nam</span>
          <span className="hidden text-primary-100 sm:inline">Cổng thông tin nội bộ</span>
        </div>
      </div>

      {/* Primary header — logo, flat horizontal nav, user menu */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center gap-8 px-6 py-3 sm:px-8">
          <div className="flex flex-shrink-0 items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-primary text-white">
              <Landmark size={19} strokeWidth={2} />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-body font-semibold text-text-primary">Hệ thống Quản lý KHCN</p>
              <p className="truncate text-caption text-text-muted">Tổng công ty Đường sắt Việt Nam</p>
            </div>
          </div>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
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

          <SearchBox />

          <div className="ml-auto flex flex-shrink-0 items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-light text-body-sm font-semibold text-primary">
              A
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded px-2 py-1.5 text-body-sm font-medium text-text-secondary transition-colors hover:bg-background hover:text-danger"
            >
              <LogOut size={16} strokeWidth={2} />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>

        {/* Mobile nav row — flat items wrap below the header bar on small screens */}
        <nav className="flex items-center gap-1 overflow-x-auto border-t border-border px-4 py-1.5 md:hidden">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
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
  );
}
