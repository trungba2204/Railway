import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Loader2, CheckCircle2, Users2, ArrowRight, Plus, } from 'lucide-react';
import { apiClient, hoiDongService } from '@/services/api';
import { PageHeader } from '@/components/ui';
export function Dashboard() {
    const navigate = useNavigate();
    const { data: nhiemVuList = [] } = useQuery({
        queryKey: ['dashboard-nhiem-vu'],
        queryFn: async () => {
            const res = await apiClient.get('/nhiem-vu');
            return res.data || [];
        },
    });
    const { data: hoiDongList = [] } = useQuery({
        queryKey: ['dashboard-hoi-dong'],
        queryFn: async () => {
            const res = await hoiDongService.getAll();
            return res.data || [];
        },
    });
    const cards = [
        {
            label: 'Tổng nhiệm vụ',
            value: nhiemVuList.length,
            icon: ClipboardList,
        },
        {
            label: 'Đang thực hiện',
            value: nhiemVuList.filter((n) => n.trangThai === 'DANG_THUC_HIEN').length,
            icon: Loader2,
        },
        {
            label: 'Đã hoàn thành',
            value: nhiemVuList.filter((n) => n.trangThai === 'HOAN_THANH').length,
            icon: CheckCircle2,
        },
        {
            label: 'Hội đồng khoa học',
            value: hoiDongList.length,
            icon: Users2,
        },
    ];
    return (_jsxs("div", { className: "mx-auto max-w-6xl px-8 py-8", children: [_jsx(PageHeader, { title: "Trang ch\u1EE7", description: "T\u1ED5ng quan ho\u1EA1t \u0111\u1ED9ng qu\u1EA3n l\u00FD nhi\u1EC7m v\u1EE5 khoa h\u1ECDc v\u00E0 c\u00F4ng ngh\u1EC7" }), _jsx("div", { className: "mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4", children: cards.map((card) => (_jsxs("div", { className: "card p-5", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("p", { className: "text-label text-text-muted", children: card.label }), _jsx(card.icon, { size: 16, strokeWidth: 2, className: "text-text-muted" })] }), _jsx("p", { className: "mt-2 text-display text-text-primary", children: card.value })] }, card.label))) }), _jsxs("div", { className: "card p-6", children: [_jsx("h2", { className: "text-h2 text-text-primary", children: "Thao t\u00E1c nhanh" }), _jsxs("div", { className: "mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3", children: [_jsxs("button", { onClick: () => navigate('/nhiem-vu'), className: "flex items-center justify-between rounded border border-border px-4 py-3 text-left text-body-sm font-medium text-text-primary transition-colors hover:border-primary hover:bg-primary-light hover:text-primary", children: ["Danh s\u00E1ch nhi\u1EC7m v\u1EE5", _jsx(ArrowRight, { size: 15 })] }), _jsxs("button", { onClick: () => navigate('/nhiem-vu/create'), className: "flex items-center justify-between rounded border border-border px-4 py-3 text-left text-body-sm font-medium text-text-primary transition-colors hover:border-primary hover:bg-primary-light hover:text-primary", children: ["T\u1EA1o nhi\u1EC7m v\u1EE5 m\u1EDBi", _jsx(Plus, { size: 15 })] }), _jsxs("button", { onClick: () => navigate('/hoi-dong'), className: "flex items-center justify-between rounded border border-border px-4 py-3 text-left text-body-sm font-medium text-text-primary transition-colors hover:border-primary hover:bg-primary-light hover:text-primary", children: ["Qu\u1EA3n l\u00FD h\u1ED9i \u0111\u1ED3ng", _jsx(ArrowRight, { size: 15 })] })] })] })] }));
}
