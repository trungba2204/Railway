import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  back?: ReactNode;
}

export function PageHeader({ title, description, action, back }: PageHeaderProps) {
  return (
    <div className="mb-6">
      {back}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-h1 text-text-primary">{title}</h1>
          {description && (
            <p className="mt-1 text-body text-text-secondary">{description}</p>
          )}
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    </div>
  );
}
