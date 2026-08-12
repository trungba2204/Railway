import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AlertTriangle } from 'lucide-react';
export function ErrorState({ message = 'Đã xảy ra lỗi khi tải dữ liệu.' }) {
    return (_jsxs("div", { className: "flex flex-col items-center justify-center gap-3 rounded-md border border-danger-light bg-danger-light px-6 py-12 text-center", children: [_jsx(AlertTriangle, { size: 22, className: "text-danger", strokeWidth: 1.75 }), _jsx("p", { className: "text-body-sm text-danger", children: message })] }));
}
