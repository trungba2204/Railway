import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users2 } from 'lucide-react';
import { apiClient, hoiDongService } from '@/services/api';
import { PageHeader, StatusBadge, EmptyState, LoadingState, ErrorState, } from '@/components/ui';
const statusMeta = {
    DA_THANH_LAP: { label: 'Đã thành lập', tone: 'info' },
    DA_HOP: { label: 'Đã họp', tone: 'success' },
    HOAN_THANH: { label: 'Hoàn thành', tone: 'neutral' },
};
export function HoiDongListPage() {
    const navigate = useNavigate();
    const [loaiHoiDongId, setLoaiHoiDongId] = useState('');
    const [nam, setNam] = useState('');
    const { data: items = [], isLoading, isError } = useQuery({
        queryKey: ['hoi-dong', loaiHoiDongId, nam],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (loaiHoiDongId)
                params.append('loaiHoiDongId', loaiHoiDongId);
            if (nam)
                params.append('nam', nam);
            const res = await apiClient.get(`/hoidong?${params.toString()}`);
            return res.data;
        },
    });
    const { data: loaiOptions = [] } = useQuery({
        queryKey: ['loai-hoi-dong'],
        queryFn: async () => {
            const res = await hoiDongService.getLoaiList();
            return res.data;
        },
    });
    const loaiMap = new Map(loaiOptions.map((l) => [l.id, l.ten]));
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
    return (_jsxs("div", { className: "mx-auto max-w-6xl px-8 py-8", children: [_jsx(PageHeader, { title: "H\u1ED9i \u0111\u1ED3ng khoa h\u1ECDc", description: "Qu\u1EA3n l\u00FD h\u1ED9i \u0111\u1ED3ng ch\u1EA5m \u0111i\u1EC3m, nghi\u1EC7m thu v\u00E0 t\u01B0 v\u1EA5n nhi\u1EC7m v\u1EE5 KHCN", action: _jsxs("button", { onClick: () => navigate('/hoi-dong/create'), className: "btn-primary btn-md", children: [_jsx(Plus, { size: 15 }), "T\u1EA1o h\u1ED9i \u0111\u1ED3ng"] }) }), _jsx("div", { className: "card mb-4 p-4", children: _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Lo\u1EA1i h\u1ED9i \u0111\u1ED3ng" }), _jsxs("select", { value: loaiHoiDongId, onChange: (e) => setLoaiHoiDongId(e.target.value), className: "input", children: [_jsx("option", { value: "", children: "T\u1EA5t c\u1EA3 lo\u1EA1i" }), loaiOptions.map((l) => (_jsx("option", { value: l.id, children: l.ten }, l.id)))] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "N\u0103m" }), _jsxs("select", { value: nam, onChange: (e) => setNam(e.target.value), className: "input", children: [_jsx("option", { value: "", children: "T\u1EA5t c\u1EA3 n\u0103m" }), years.map((y) => (_jsx("option", { value: y, children: y }, y)))] })] })] }) }), _jsx("div", { className: "card overflow-hidden", children: isLoading ? (_jsx(LoadingState, {})) : isError ? (_jsx(ErrorState, {})) : items.length === 0 ? (_jsx(EmptyState, { icon: Users2, title: "Ch\u01B0a c\u00F3 h\u1ED9i \u0111\u1ED3ng n\u00E0o", description: "Kh\u00F4ng t\u00ECm th\u1EA5y h\u1ED9i \u0111\u1ED3ng ph\u00F9 h\u1EE3p v\u1EDBi b\u1ED9 l\u1ECDc hi\u1EC7n t\u1EA1i.", action: _jsxs("button", { onClick: () => navigate('/hoi-dong/create'), className: "btn-primary btn-sm", children: [_jsx(Plus, { size: 14 }), "T\u1EA1o h\u1ED9i \u0111\u1ED3ng m\u1EDBi"] }) })) : (_jsxs("table", { className: "w-full text-left", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-border", children: [_jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "Lo\u1EA1i h\u1ED9i \u0111\u1ED3ng" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "Chuy\u00EAn ng\u00E0nh" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "N\u0103m" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "Th\u00E0nh vi\u00EAn" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "Tr\u1EA1ng th\u00E1i" }), _jsx("th", { className: "px-5 py-3" })] }) }), _jsx("tbody", { children: items.map((item) => {
                                const meta = statusMeta[item.trangThai] ?? { label: item.trangThai, tone: 'neutral' };
                                return (_jsxs("tr", { onClick: () => navigate(`/hoi-dong/${item.id}`), className: "cursor-pointer border-b border-border last:border-0 hover:bg-background", children: [_jsx("td", { className: "px-5 py-3.5 text-body text-text-primary", children: loaiMap.get(item.loaiHoiDongId) || `Hội đồng #${item.id}` }), _jsx("td", { className: "px-5 py-3.5 text-body-sm text-text-secondary", children: item.chuyenNganh || '—' }), _jsx("td", { className: "px-5 py-3.5 text-body-sm text-text-secondary", children: item.nam || '—' }), _jsx("td", { className: "px-5 py-3.5 text-body-sm text-text-secondary", children: item.soThanhVien }), _jsx("td", { className: "px-5 py-3.5", children: _jsx(StatusBadge, { label: meta.label, tone: meta.tone }) }), _jsx("td", { className: "px-5 py-3.5 text-right", children: _jsx("span", { className: "text-body-sm font-medium text-primary", children: "Xem chi ti\u1EBFt" }) })] }, item.id));
                            }) })] })) })] }));
}
