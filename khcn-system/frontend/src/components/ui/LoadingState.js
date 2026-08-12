import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Loader2 } from 'lucide-react';
export function LoadingState({ label = 'Đang tải dữ liệu...' }) {
    return (_jsxs("div", { className: "flex flex-col items-center justify-center gap-3 px-6 py-16 text-text-muted", children: [_jsx(Loader2, { size: 22, className: "animate-spin", strokeWidth: 2 }), _jsx("p", { className: "text-body-sm", children: label })] }));
}
