import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
export function BackLink({ to, label = 'Quay lại' }) {
    const navigate = useNavigate();
    return (_jsxs("button", { onClick: () => (to ? navigate(to) : navigate(-1)), className: "mb-3 inline-flex items-center gap-1.5 text-body-sm font-medium text-text-secondary transition-colors hover:text-primary", children: [_jsx(ArrowLeft, { size: 15, strokeWidth: 2 }), label] }));
}
