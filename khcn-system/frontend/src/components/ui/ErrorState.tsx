import { AlertTriangle } from 'lucide-react';

export function ErrorState({ message = 'Đã xảy ra lỗi khi tải dữ liệu.' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-danger-light bg-danger-light px-6 py-12 text-center">
      <AlertTriangle size={22} className="text-danger" strokeWidth={1.75} />
      <p className="text-body-sm text-danger">{message}</p>
    </div>
  );
}
