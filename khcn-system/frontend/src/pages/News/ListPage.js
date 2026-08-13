import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Plus, Newspaper } from 'lucide-react';
import { baiVietService } from '@/services/api';
import { PageHeader, StatusBadge, EmptyState, ErrorState, Table, Button } from '@/components/ui';
const statusMeta = {
    NHAP: { label: 'Nháp', tone: 'neutral' },
    CHO_DUYET: { label: 'Chờ duyệt', tone: 'warning' },
    DA_DANG: { label: 'Đã đăng', tone: 'success' },
    TU_CHOI: { label: 'Bị từ chối', tone: 'danger' },
};
export function NewsListPage() {
    const navigate = useNavigate();
    const [danhMucId, setDanhMucId] = useState('');
    const { data: categories = [] } = useQuery({
        queryKey: ['bai-viet-danh-muc'],
        queryFn: () => baiVietService.getCategories(),
        select: (res) => res.data,
    });
    const { data: articles, isLoading, isError } = useQuery({
        queryKey: ['bai-viet', danhMucId],
        queryFn: () => baiVietService.getAll(danhMucId ? Number(danhMucId) : undefined),
        select: (res) => res.data,
    });
    return (_jsxs("div", { className: "mx-auto max-w-6xl px-8 py-8", children: [_jsx(PageHeader, { title: "Tin t\u1EE9c", description: "Th\u00F4ng b\u00E1o v\u00E0 ho\u1EA1t \u0111\u1ED9ng c\u1EE7a \u0111\u01A1n v\u1ECB", action: _jsxs(Button, { onClick: () => navigate('/tin-tuc/tao-moi'), children: [_jsx(Plus, { size: 15 }), "Vi\u1EBFt b\u00E0i"] }) }), _jsxs("div", { className: "grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]", children: [_jsxs("aside", { className: "card h-fit p-3", children: [_jsx("p", { className: "mb-2 px-2 text-label uppercase tracking-wide text-text-muted", children: "Danh m\u1EE5c" }), _jsx("button", { onClick: () => setDanhMucId(''), className: `block w-full rounded px-2.5 py-1.5 text-left text-body-sm transition-colors ${danhMucId === '' ? 'bg-primary-light font-medium text-primary' : 'text-text-secondary hover:bg-background'}`, children: "T\u1EA5t c\u1EA3" }), categories.map((c) => (_jsx("button", { onClick: () => setDanhMucId(String(c.id)), className: `block w-full rounded px-2.5 py-1.5 text-left text-body-sm transition-colors ${danhMucId === String(c.id) ? 'bg-primary-light font-medium text-primary' : 'text-text-secondary hover:bg-background'}`, children: c.ten }, c.id)))] }), isError ? (_jsx(ErrorState, {})) : (_jsx(Table, { columns: [
                            { key: 'tieuDe', header: 'Tiêu đề', render: (a) => a.tieuDe },
                            { key: 'danhMuc', header: 'Danh mục', render: (a) => a.danhMucTen || '—' },
                            {
                                key: 'status',
                                header: 'Trạng thái',
                                render: (a) => {
                                    const meta = statusMeta[a.trangThai] ?? { label: a.trangThai, tone: 'neutral' };
                                    return _jsx(StatusBadge, { label: meta.label, tone: meta.tone });
                                },
                            },
                            {
                                key: 'ngayDang',
                                header: 'Ngày đăng',
                                render: (a) => (a.ngayDang ? new Date(a.ngayDang).toLocaleDateString('vi-VN') : '—'),
                            },
                        ], rows: articles ?? [], rowKey: (a) => a.id, onRowClick: (a) => navigate(`/tin-tuc/${a.id}`), page: 1, pageSize: Math.max(articles?.length ?? 1, 1), totalCount: articles?.length ?? 0, onPageChange: () => { }, loading: isLoading, empty: _jsx(EmptyState, { icon: Newspaper, title: "Ch\u01B0a c\u00F3 tin t\u1EE9c n\u00E0o", description: "Ch\u01B0a c\u00F3 b\u00E0i vi\u1EBFt n\u00E0o trong danh m\u1EE5c n\u00E0y.", action: _jsxs(Button, { size: "sm", onClick: () => navigate('/tin-tuc/tao-moi'), children: [_jsx(Plus, { size: 14 }), "Vi\u1EBFt b\u00E0i m\u1EDBi"] }) }) }))] })] }));
}
