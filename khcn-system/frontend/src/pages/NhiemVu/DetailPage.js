import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { FileText } from 'lucide-react';
import { apiClient } from '@/services/api';
import { FileAttachments } from '@/components/FileAttachments';
import { AuditHistory } from '@/components/AuditHistory';
import { BackLink, PageHeader, StatusBadge, LoadingState, ErrorState, SectionCard, Field, FieldGrid, } from '@/components/ui';
const statusMeta = {
    DE_XUAT: { label: 'Đề xuất', tone: 'neutral' },
    DANG_THUC_HIEN: { label: 'Đang thực hiện', tone: 'info' },
    HOAN_THANH: { label: 'Hoàn thành', tone: 'success' },
    HUY: { label: 'Hủy', tone: 'danger' },
};
const statuses = ['DE_XUAT', 'DANG_THUC_HIEN', 'HOAN_THANH', 'HUY'];
export function NhiemVuDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [selectedStatus, setSelectedStatus] = useState('');
    const { data: nhiemVu, isLoading, error } = useQuery({
        queryKey: ['nhiem-vu', id],
        queryFn: async () => {
            const res = await apiClient.get(`/nhiem-vu/${id}`);
            return res.data;
        },
    });
    const changeStatusMutation = useMutation({
        mutationFn: async (newStatus) => {
            await apiClient.post(`/nhiem-vu/${id}/change-status`, {
                newStatus,
            });
        },
        onSuccess: () => {
            setSelectedStatus('');
            window.location.reload();
        },
    });
    if (isLoading)
        return (_jsx("div", { className: "mx-auto max-w-4xl px-8 py-8", children: _jsx(LoadingState, {}) }));
    if (error)
        return (_jsx("div", { className: "mx-auto max-w-4xl px-8 py-8", children: _jsx(ErrorState, { message: "Kh\u00F4ng th\u1EC3 t\u1EA3i th\u00F4ng tin nhi\u1EC7m v\u1EE5." }) }));
    if (!nhiemVu)
        return null;
    const nextStatuses = statuses.filter((s) => statuses.indexOf(s) > statuses.indexOf(nhiemVu.trangThai));
    const currentMeta = statusMeta[nhiemVu.trangThai] ?? { label: nhiemVu.trangThai, tone: 'neutral' };
    return (_jsxs("div", { className: "mx-auto max-w-4xl px-8 py-8", children: [_jsx(BackLink, { to: "/nhiem-vu", label: "Danh s\u00E1ch nhi\u1EC7m v\u1EE5" }), _jsx(PageHeader, { title: nhiemVu.tenNhiemVu, description: `Mã nhiệm vụ ${nhiemVu.maNhiemVu || '—'} · Năm kế hoạch ${nhiemVu.namKeHoach}`, action: _jsx(StatusBadge, { label: currentMeta.label, tone: currentMeta.tone }) }), _jsxs("div", { className: "space-y-5", children: [_jsxs(SectionCard, { title: "Th\u00F4ng tin chung", children: [_jsxs(FieldGrid, { children: [_jsx(Field, { label: "M\u00E3 nhi\u1EC7m v\u1EE5", children: nhiemVu.maNhiemVu || '—' }), _jsx(Field, { label: "N\u0103m th\u1EF1c hi\u1EC7n", children: nhiemVu.namKeHoach }), _jsx(Field, { label: "T\u00EAn nhi\u1EC7m v\u1EE5", span: 2, children: nhiemVu.tenNhiemVu }), _jsx(Field, { label: "X\u1EBFp lo\u1EA1i nghi\u1EC7m thu", children: nhiemVu.xepLoaiNghiemThu || 'Chưa xếp loại' })] }), nextStatuses.length > 0 && (_jsxs("div", { className: "mt-6 border-t border-border pt-5", children: [_jsx("p", { className: "label mb-3", children: "Chuy\u1EC3n tr\u1EA1ng th\u00E1i" }), _jsx("div", { className: "flex flex-wrap gap-2", children: nextStatuses.map((status) => {
                                            const meta = statusMeta[status];
                                            const active = selectedStatus === status;
                                            return (_jsx("button", { onClick: () => setSelectedStatus(status), className: `rounded border px-3.5 py-1.5 text-body-sm font-medium transition-colors ${active
                                                    ? 'border-primary bg-primary-light text-primary'
                                                    : 'border-border text-text-secondary hover:border-primary hover:text-primary'}`, children: meta.label }, status));
                                        }) }), selectedStatus && (_jsxs("div", { className: "mt-4 rounded border border-primary-light bg-primary-light px-4 py-3.5", children: [_jsxs("p", { className: "mb-3 text-body-sm text-text-primary", children: ["X\u00E1c nh\u1EADn chuy\u1EC3n tr\u1EA1ng th\u00E1i sang", ' ', _jsx("strong", { children: statusMeta[selectedStatus]?.label }), "?"] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => changeStatusMutation.mutate(selectedStatus), disabled: changeStatusMutation.isPending, className: "btn-primary btn-sm", children: changeStatusMutation.isPending ? 'Đang xử lý...' : 'Xác nhận' }), _jsx("button", { onClick: () => setSelectedStatus(''), className: "btn-secondary btn-sm", children: "H\u1EE7y" })] })] }))] }))] }), nhiemVu.hoiDong && nhiemVu.hoiDong.length > 0 && (_jsx(SectionCard, { title: `Hội đồng liên quan (${nhiemVu.hoiDong.length})`, children: _jsx("div", { className: "space-y-2", children: nhiemVu.hoiDong.map((hd) => {
                                const meta = statusMeta[hd.trangThai] ?? { label: hd.trangThai, tone: 'neutral' };
                                return (_jsxs("button", { onClick: () => navigate(`/hoi-dong/${hd.id}`), className: "flex w-full items-center justify-between rounded border border-border px-4 py-3 text-left transition-colors hover:border-primary hover:bg-primary-light", children: [_jsxs("span", { className: "flex items-center gap-2 text-body-sm text-text-primary", children: [_jsx(FileText, { size: 15, className: "text-text-muted" }), "H\u1ED9i \u0111\u1ED3ng #", hd.id] }), _jsx(StatusBadge, { label: meta.label, tone: meta.tone })] }, hd.id));
                            }) }) })), _jsx(FileAttachments, { entityType: "NhiemVu", entityId: Number(id) }), _jsx(AuditHistory, { entityType: "NhiemVu", entityId: Number(id) })] })] }));
}
