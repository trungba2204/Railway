import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { nhiemVuService } from '@/services/api';
import { useState } from 'react';
import { PageHeader, StatusBadge, EmptyState, LoadingState, ErrorState } from '@/components/ui';
const statusMeta = {
    DE_XUAT: { label: 'Đề xuất', tone: 'neutral' },
    DANG_THUC_HIEN: { label: 'Đang thực hiện', tone: 'info' },
    DA_NGHIEM_THU_TCT: { label: 'Đã nghiệm thu', tone: 'success' },
    HOAN_THANH: { label: 'Hoàn thành', tone: 'success' },
    KHONG_HOAN_THANH_CHU_QUAN: { label: 'Không hoàn thành (chủ quan)', tone: 'danger' },
    KHONG_HOAN_THANH_KHACH_QUAN: { label: 'Không hoàn thành (khách quan)', tone: 'warning' },
    HUY: { label: 'Hủy', tone: 'danger' },
};
export function NhiemVuListPage() {
    const navigate = useNavigate();
    const [year, setYear] = useState(new Date().getFullYear());
    const [status, setStatus] = useState('');
    const { data: nhiemVus, isLoading, isError } = useQuery({
        queryKey: ['nhiem-vu', year, status],
        queryFn: () => nhiemVuService.getAll(year, status || undefined),
        select: (res) => res.data,
    });
    return (_jsxs("div", { className: "mx-auto max-w-6xl px-8 py-8", children: [_jsx(PageHeader, { title: "Nhi\u1EC7m v\u1EE5 khoa h\u1ECDc & c\u00F4ng ngh\u1EC7", description: "Danh s\u00E1ch nhi\u1EC7m v\u1EE5 KHCN theo n\u0103m k\u1EBF ho\u1EA1ch v\u00E0 tr\u1EA1ng th\u00E1i th\u1EF1c hi\u1EC7n", action: _jsxs("button", { onClick: () => navigate('/nhiem-vu/create'), className: "btn-primary btn-md", children: [_jsx(Plus, { size: 15 }), "T\u1EA1o nhi\u1EC7m v\u1EE5"] }) }), _jsx("div", { className: "card mb-4 p-4", children: _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "N\u0103m k\u1EBF ho\u1EA1ch" }), _jsx("input", { type: "number", value: year, onChange: (e) => setYear(parseInt(e.target.value, 10)), className: "input" })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Tr\u1EA1ng th\u00E1i" }), _jsxs("select", { value: status, onChange: (e) => setStatus(e.target.value), className: "input", children: [_jsx("option", { value: "", children: "T\u1EA5t c\u1EA3 tr\u1EA1ng th\u00E1i" }), _jsx("option", { value: "DE_XUAT", children: "\u0110\u1EC1 xu\u1EA5t" }), _jsx("option", { value: "DANG_THUC_HIEN", children: "\u0110ang th\u1EF1c hi\u1EC7n" }), _jsx("option", { value: "HOAN_THANH", children: "Ho\u00E0n th\u00E0nh" })] })] })] }) }), _jsx("div", { className: "card overflow-hidden", children: isLoading ? (_jsx(LoadingState, {})) : isError ? (_jsx(ErrorState, {})) : !nhiemVus || nhiemVus.length === 0 ? (_jsx(EmptyState, { title: "Ch\u01B0a c\u00F3 nhi\u1EC7m v\u1EE5 n\u00E0o", description: "Kh\u00F4ng t\u00ECm th\u1EA5y nhi\u1EC7m v\u1EE5 ph\u00F9 h\u1EE3p v\u1EDBi b\u1ED9 l\u1ECDc hi\u1EC7n t\u1EA1i. H\u00E3y th\u1EED thay \u0111\u1ED5i n\u0103m ho\u1EB7c tr\u1EA1ng th\u00E1i.", action: _jsxs("button", { onClick: () => navigate('/nhiem-vu/create'), className: "btn-primary btn-sm", children: [_jsx(Plus, { size: 14 }), "T\u1EA1o nhi\u1EC7m v\u1EE5 m\u1EDBi"] }) })) : (_jsxs("table", { className: "w-full text-left", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-border", children: [_jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "M\u00E3 nhi\u1EC7m v\u1EE5" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "T\u00EAn nhi\u1EC7m v\u1EE5" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "N\u0103m" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "Tr\u1EA1ng th\u00E1i" }), _jsx("th", { className: "px-5 py-3" })] }) }), _jsx("tbody", { children: nhiemVus.map((nv) => {
                                const meta = statusMeta[nv.trangThai] ?? { label: nv.trangThai, tone: 'neutral' };
                                return (_jsxs("tr", { onClick: () => navigate(`/nhiem-vu/${nv.id}`), className: "cursor-pointer border-b border-border last:border-0 hover:bg-background", children: [_jsx("td", { className: "px-5 py-3.5 text-body-sm text-text-secondary", children: nv.maNhiemVu || '—' }), _jsx("td", { className: "px-5 py-3.5 text-body text-text-primary", children: nv.tenNhiemVu }), _jsx("td", { className: "px-5 py-3.5 text-body-sm text-text-secondary", children: nv.namKeHoach }), _jsx("td", { className: "px-5 py-3.5", children: _jsx(StatusBadge, { label: meta.label, tone: meta.tone }) }), _jsx("td", { className: "px-5 py-3.5 text-right", children: _jsx(ChevronRight, { size: 16, className: "inline text-text-muted" }) })] }, nv.id));
                            }) })] })) })] }));
}
