import { Loader2 } from 'lucide-react';

export function LoadingState({ label = 'Đang tải dữ liệu...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-text-muted">
      <Loader2 size={22} className="animate-spin" strokeWidth={2} />
      <p className="text-body-sm">{label}</p>
    </div>
  );
}
