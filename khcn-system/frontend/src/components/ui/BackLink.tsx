import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface BackLinkProps {
  to?: string;
  label?: string;
}

export function BackLink({ to, label = 'Quay lại' }: BackLinkProps) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => (to ? navigate(to) : navigate(-1))}
      className="mb-3 inline-flex items-center gap-1.5 text-body-sm font-medium text-text-secondary transition-colors hover:text-primary"
    >
      <ArrowLeft size={15} strokeWidth={2} />
      {label}
    </button>
  );
}
