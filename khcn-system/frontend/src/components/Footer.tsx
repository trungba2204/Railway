import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin } from 'lucide-react'

const linkColumns: { title: string; links: { label: string; to: string }[] }[] = [
  {
    title: 'Liên kết',
    links: [
      { label: 'Trang chủ', to: '/' },
      { label: 'Giới thiệu', to: '/gioi-thieu' },
      { label: 'Tin tức', to: '/tin-tuc' },
      { label: 'Văn bản', to: '/van-ban' },
    ],
  },
  {
    title: 'Hỗ trợ',
    links: [
      { label: 'Lịch công tác', to: '/lich-cong-tac' },
      { label: 'Hỏi đáp chính sách', to: '/hoi-dap-chinh-sach' },
      { label: 'Thư viện', to: '/thu-vien' },
      { label: 'Đăng nhập nội bộ', to: '/login' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="bg-primary-darkest text-white">
      <div className="h-0.5 bg-secondary" />
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white/10 text-body font-bold text-white">
              K
            </div>
            <div className="leading-tight">
              <p className="text-body font-semibold text-white">Hệ thống Quản lý KHCN</p>
              <p className="text-caption text-white/60">Tổng công ty Đường sắt Việt Nam</p>
            </div>
          </Link>
          <p className="mt-3 text-body-sm text-white/60">
            Cổng thông tin quản lý nhiệm vụ khoa học &amp; công nghệ.
          </p>
        </div>

        {linkColumns.map((col) => (
          <div key={col.title}>
            <p className="text-label font-semibold uppercase tracking-wide text-white/80">{col.title}</p>
            <ul className="mt-3 space-y-2">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-body-sm text-white/60 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <p className="text-label font-semibold uppercase tracking-wide text-white/80">Liên hệ</p>
          <ul className="mt-3 space-y-2 text-body-sm text-white/60">
            <li className="flex items-start gap-2">
              <MapPin size={15} strokeWidth={2} className="mt-0.5 flex-shrink-0" />
              <span>Ban Hợp tác Quốc tế &amp; Khoa học Công nghệ</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail size={15} strokeWidth={2} className="flex-shrink-0" />
              <span>khcn@example.vn</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={15} strokeWidth={2} className="flex-shrink-0" />
              <span>(024) 000 0000</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-4 text-center sm:px-8">
          <p className="text-caption text-white/50">
            © {new Date().getFullYear()} Hệ thống Quản lý Nhiệm vụ Khoa học &amp; Công nghệ. Bản quyền nội bộ.
          </p>
        </div>
      </div>
    </footer>
  )
}
