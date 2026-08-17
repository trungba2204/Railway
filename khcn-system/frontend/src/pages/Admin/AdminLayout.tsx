import { NavLink, Outlet } from 'react-router-dom'
import { Users2, Building2, Landmark, Newspaper, FileText, CalendarDays, MessageCircleQuestion, Images } from 'lucide-react'

const adminNav = [
  { label: 'Tin tức', path: '/quan-tri/tin-tuc', icon: Newspaper },
  { label: 'Văn bản', path: '/quan-tri/van-ban', icon: FileText },
  { label: 'Lịch công tác', path: '/quan-tri/lich-cong-tac', icon: CalendarDays },
  { label: 'Hỏi đáp chính sách', path: '/quan-tri/hoi-dap-chinh-sach', icon: MessageCircleQuestion },
  { label: 'Người dùng', path: '/quan-tri/nguoi-dung', icon: Users2 },
  { label: 'Phòng ban', path: '/quan-tri/phong-ban', icon: Building2 },
  { label: 'Đảng ủy / Chi bộ', path: '/quan-tri/chi-bo', icon: Landmark },
  { label: 'Thư viện', path: '/quan-tri/thu-vien', icon: Images },
]

export function AdminLayout() {
  return (
    <div className="mx-auto flex max-w-6xl gap-8 px-8 py-8">
      <aside className="w-52 flex-shrink-0">
        <p className="mb-2 px-2 text-label uppercase tracking-wide text-text-muted">Quản trị</p>
        <nav className="space-y-0.5">
          {adminNav.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded px-2.5 py-2 text-body-sm font-medium transition-colors ${
                  isActive ? 'bg-primary-light text-primary' : 'text-text-secondary hover:bg-background'
                }`
              }
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  )
}
