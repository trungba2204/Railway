import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function SectionCard({ title, description, action, children, className = '' }) {
    return (_jsxs("section", { className: `card p-6 ${className}`, children: [(title || action) && (_jsxs("div", { className: "mb-5 flex items-start justify-between gap-4", children: [_jsxs("div", { children: [title && _jsx("h2", { className: "text-h2 text-text-primary", children: title }), description && _jsx("p", { className: "mt-0.5 text-body-sm text-text-secondary", children: description })] }), action] })), children] }));
}
export function Field({ label, children, span = 1 }) {
    return (_jsxs("div", { className: span === 2 ? 'sm:col-span-2' : '', children: [_jsx("dt", { className: "text-label text-text-muted", children: label }), _jsx("dd", { className: "mt-1 text-body text-text-primary", children: children })] }));
}
export function FieldGrid({ children }) {
    return _jsx("dl", { className: "grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2", children: children });
}
