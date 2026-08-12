import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Inbox } from 'lucide-react';
export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
    return (_jsxs("div", { className: "flex flex-col items-center justify-center px-6 py-16 text-center", children: [_jsx("div", { className: "mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-background text-text-muted", children: _jsx(Icon, { size: 22, strokeWidth: 1.75 }) }), _jsx("p", { className: "text-h3 text-text-primary", children: title }), description && (_jsx("p", { className: "mt-1.5 max-w-sm text-body-sm text-text-secondary", children: description })), action && _jsx("div", { className: "mt-5", children: action })] }));
}
