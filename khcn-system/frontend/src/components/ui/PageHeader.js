import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function PageHeader({ title, description, action, back }) {
    return (_jsxs("div", { className: "mb-6", children: [back, _jsxs("div", { className: "flex items-start justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-h1 text-text-primary", children: title }), description && (_jsx("p", { className: "mt-1 text-body text-text-secondary", children: description }))] }), action && _jsx("div", { className: "flex-shrink-0", children: action })] })] }));
}
