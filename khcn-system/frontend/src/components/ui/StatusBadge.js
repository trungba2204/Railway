import { jsx as _jsx } from "react/jsx-runtime";
const toneClasses = {
    neutral: 'bg-background text-text-secondary border-border',
    info: 'bg-info-light text-info border-transparent',
    success: 'bg-success-light text-success border-transparent',
    warning: 'bg-warning-light text-warning border-transparent',
    danger: 'bg-danger-light text-danger border-transparent',
};
export function StatusBadge({ label, tone = 'neutral' }) {
    return (_jsx("span", { className: `inline-flex items-center rounded-sm border px-2 py-0.5 text-caption font-medium ${toneClasses[tone]}`, children: label }));
}
