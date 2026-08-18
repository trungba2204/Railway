import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin } from 'lucide-react'
import { Reveal } from '@/components/Reveal'

// Contact details mirror Footer.tsx's real values exactly — no new data is
// invented here. No contact-submission backend endpoint exists, so this
// page intentionally does not present a form that fakes a success flow;
// it surfaces the real channels (address/phone/email) instead.
const contactItems = [
  { icon: MapPin, label: 'Địa chỉ', value: 'Ban Hợp tác Quốc tế & Khoa học Công nghệ' },
  { icon: Mail, label: 'Email', value: 'khcn@example.vn' },
  { icon: Phone, label: 'Điện thoại', value: '(024) 000 0000' },
]

export function ContactPage() {
  return (
    <Reveal>
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8">
          <nav className="flex items-center gap-2 text-body-sm text-text-muted">
            <Link to="/" className="hover:text-secondary">
              Trang chủ
            </Link>
            <span>/</span>
            <span className="font-medium text-secondary">Liên hệ</span>
          </nav>
          <h1 className="mt-4 text-display text-text-primary sm:text-hero sm:leading-[1.15]">Liên hệ</h1>
        </div>
      </div>

      <div className="bg-background">
        <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
          <p className="max-w-2xl text-body text-text-secondary">
            Vui lòng liên hệ qua hotline hoặc email để được hỗ trợ về hoạt động khoa học &amp; công nghệ.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {contactItems.map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-start gap-3 rounded-md border border-border bg-surface p-6"
              >
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded bg-secondary-light text-secondary">
                  <item.icon size={18} strokeWidth={2} />
                </span>
                <div>
                  <p className="text-caption font-medium uppercase tracking-wide text-text-muted">{item.label}</p>
                  <p className="mt-1 text-body text-text-primary">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  )
}
