import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Users2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Landmark,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    heading: 'Tổng quan',
    items: [{ label: 'Trang chủ', path: '/dashboard', icon: LayoutDashboard }],
  },
  {
    heading: 'Quản lý nhiệm vụ',
    items: [{ label: 'Nhiệm vụ KHCN', path: '/nhiem-vu', icon: ClipboardList }],
  },
  {
    heading: 'Hội đồng khoa học',
    items: [{ label: 'Hội đồng', path: '/hoi-dong', icon: Users2 }],
  },
];

export function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-background">
      <aside
        className={`flex flex-shrink-0 flex-col border-r border-border bg-surface transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="flex h-14 flex-shrink-0 items-center gap-2.5 border-b border-border px-4">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded bg-primary text-white">
            <Landmark size={17} strokeWidth={2} />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-body-sm font-semibold text-text-primary">
                Hệ thống KHCN
              </p>
              <p className="truncate text-caption text-text-muted">TCT Đường sắt VN</p>
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => (
            <div key={group.heading} className="mb-5 last:mb-0">
              {!collapsed && (
                <p className="mb-1.5 px-2 text-caption font-semibold uppercase tracking-wide text-text-muted">
                  {group.heading}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded px-2.5 py-2 text-body-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-primary-light text-primary'
                          : 'text-text-secondary hover:bg-background hover:text-text-primary'
                      } ${collapsed ? 'justify-center' : ''}`
                    }
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon size={17} strokeWidth={2} className="flex-shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="flex-shrink-0 border-t border-border p-3">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="mb-1 flex w-full items-center justify-center gap-2 rounded px-2.5 py-2 text-body-sm text-text-secondary transition-colors hover:bg-background hover:text-text-primary"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!collapsed && 'Thu gọn'}
          </button>
          <button
            onClick={handleLogout}
            className={`flex w-full items-center gap-3 rounded px-2.5 py-2 text-body-sm font-medium text-text-secondary transition-colors hover:bg-danger-light hover:text-danger ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut size={17} strokeWidth={2} />
            {!collapsed && 'Đăng xuất'}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 flex-shrink-0 items-center justify-between border-b border-border bg-surface px-6">
          <p className="text-body-sm font-medium text-text-secondary">
            Hệ thống Quản lý Nhiệm vụ Khoa học &amp; Công nghệ
          </p>
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-light text-body-sm font-semibold text-primary">
              A
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
