import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, FileText } from 'lucide-react';
import { baoCaoService } from '@/services/api';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { BackLink, PageHeader, StatusBadge, EmptyState, LoadingState, } from '@/components/ui';
const statusMeta = {
    DU_THAO: { label: 'Dự thảo', tone: 'neutral' },
    DA_GUI: { label: 'Đã gửi duyệt', tone: 'warning' },
    DA_DUYET: { label: 'Đã duyệt', tone: 'success' },
};
export function BaoCaoListPage() {
    const { nhiemVuId } = useParams();
    const navigate = useNavigate();
    const { data: baoCaos = [], isLoading } = useQuery({
        queryKey: ['bao-cao', nhiemVuId],
        queryFn: async () => {
            const res = await baoCaoService.getByNhiemVu(Number(nhiemVuId));
            return res.data;
        },
    });
    return (_jsxs("div", { className: "mx-auto max-w-4xl px-8 py-8", children: [_jsx(BackLink, { to: `/nhiem-vu/${nhiemVuId}`, label: "Chi ti\u1EBFt nhi\u1EC7m v\u1EE5" }), _jsx(PageHeader, { title: "B\u00E1o c\u00E1o nhi\u1EC7m v\u1EE5", description: `Danh sách báo cáo của nhiệm vụ #${nhiemVuId}`, action: _jsxs("button", { onClick: () => navigate(`/nhiem-vu/${nhiemVuId}/bao-cao/create`), className: "btn-primary btn-md", children: [_jsx(Plus, { size: 15 }), "T\u1EA1o b\u00E1o c\u00E1o"] }) }), isLoading ? (_jsx("div", { className: "card", children: _jsx(LoadingState, {}) })) : baoCaos.length === 0 ? (_jsx("div", { className: "card", children: _jsx(EmptyState, { icon: FileText, title: "Ch\u01B0a c\u00F3 b\u00E1o c\u00E1o n\u00E0o", description: "Nhi\u1EC7m v\u1EE5 n\u00E0y ch\u01B0a c\u00F3 b\u00E1o c\u00E1o n\u00E0o \u0111\u01B0\u1EE3c t\u1EA1o.", action: _jsxs("button", { onClick: () => navigate(`/nhiem-vu/${nhiemVuId}/bao-cao/create`), className: "btn-primary btn-sm", children: [_jsx(Plus, { size: 14 }), "T\u1EA1o b\u00E1o c\u00E1o m\u1EDBi"] }) }) })) : (_jsx("div", { className: "space-y-3", children: baoCaos.map((bc) => {
                    const meta = statusMeta[bc.trangThai] ?? { label: bc.trangThai, tone: 'neutral' };
                    return (_jsxs("button", { onClick: () => navigate(`/bao-cao/${bc.id}`), className: "card flex w-full items-start justify-between p-4 text-left transition-colors hover:border-primary", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-h3 text-text-primary", children: bc.tieuDe || `Báo cáo #${bc.id}` }), _jsxs("p", { className: "mt-1 text-body-sm text-text-secondary", children: ["K\u1EF3 b\u00E1o c\u00E1o: ", bc.kyBaoCao || 'Chưa xác định'] }), _jsx("p", { className: "mt-1.5 text-caption text-text-muted", children: formatDistanceToNow(new Date(bc.createdAt), { locale: vi, addSuffix: true }) })] }), _jsx(StatusBadge, { label: meta.label, tone: meta.tone })] }, bc.id));
                }) }))] }));
}
