import type { ReactNode } from 'react';

interface SectionCardProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function SectionCard({ title, description, action, children, className = '' }: SectionCardProps) {
  return (
    <section className={`card p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {title && <h2 className="text-h2 text-text-primary">{title}</h2>}
            {description && <p className="mt-0.5 text-body-sm text-text-secondary">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

interface FieldProps {
  label: string;
  children: ReactNode;
  span?: 1 | 2;
}

export function Field({ label, children, span = 1 }: FieldProps) {
  return (
    <div className={span === 2 ? 'sm:col-span-2' : ''}>
      <dt className="text-label text-text-muted">{label}</dt>
      <dd className="mt-1 text-body text-text-primary">{children}</dd>
    </div>
  );
}

export function FieldGrid({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">{children}</dl>;
}
