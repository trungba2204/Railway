export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-background text-text-secondary border-border',
  info: 'bg-info-light text-info border-transparent',
  success: 'bg-success-light text-success border-transparent',
  warning: 'bg-warning-light text-warning border-transparent',
  danger: 'bg-danger-light text-danger border-transparent',
};

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

export function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-caption font-medium ${toneClasses[tone]}`}
    >
      {label}
    </span>
  );
}
