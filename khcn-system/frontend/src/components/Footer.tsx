export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-6 text-center sm:px-8">
        <p className="text-body-sm font-medium text-text-primary">
          Hệ thống Quản lý Nhiệm vụ Khoa học &amp; Công nghệ
        </p>
        <p className="mt-1 text-caption text-text-muted">
          Ban Hợp tác Quốc tế &amp; Khoa học Công nghệ · Liên hệ: khcn@example.vn · Số điện thoại: (024) 000 0000
        </p>
        <p className="mt-3 text-caption text-text-muted">
          © {new Date().getFullYear()} Hệ thống Quản lý Nhiệm vụ Khoa học &amp; Công nghệ. Bản quyền nội bộ.
        </p>
      </div>
    </footer>
  )
}
