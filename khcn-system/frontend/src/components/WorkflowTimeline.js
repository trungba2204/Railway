import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { EmptyState, StatusBadge } from '@/components/ui';
import { History } from 'lucide-react';
const statusMeta = {
    DE_XUAT: { label: 'Đề xuất', tone: 'neutral' },
    DANG_THUC_HIEN: { label: 'Đang thực hiện', tone: 'info' },
    DA_NGHIEM_THU_TCT: { label: 'Đã nghiệm thu', tone: 'success' },
    HOAN_THANH: { label: 'Hoàn thành', tone: 'success' },
    HUY: { label: 'Hủy', tone: 'danger' },
};
export function WorkflowTimeline({ events }) {
    if (events.length === 0) {
        return _jsx(EmptyState, { icon: History, title: "Ch\u01B0a c\u00F3 l\u1ECBch s\u1EED chuy\u1EC3n tr\u1EA1ng th\u00E1i" });
    }
    const sortedEvents = [...events].reverse();
    return (_jsx("div", { className: "space-y-0", children: sortedEvents.map((event, index) => {
            const meta = statusMeta[event.status] ?? { label: event.status, tone: 'neutral' };
            const isLast = index === sortedEvents.length - 1;
            return (_jsxs("div", { className: "flex gap-4", children: [_jsxs("div", { className: "flex flex-col items-center", children: [_jsx("div", { className: "mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full bg-primary" }), !isLast && _jsx("div", { className: "w-px flex-1 bg-border" })] }), _jsxs("div", { className: `min-w-0 flex-1 ${isLast ? '' : 'pb-5'}`, children: [_jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { className: "min-w-0", children: [_jsx(StatusBadge, { label: meta.label, tone: meta.tone }), event.createdBy && (_jsxs("p", { className: "mt-1.5 text-body-sm text-text-secondary", children: ["Ng\u01B0\u1EDDi t\u1EA1o: ", event.createdBy] }))] }), _jsx("span", { className: "flex-shrink-0 text-caption text-text-muted", children: formatDistanceToNow(new Date(event.createdAt), { locale: vi, addSuffix: true }) })] }), event.notes && (_jsx("p", { className: "mt-2 rounded border border-border bg-background px-3 py-2 text-body-sm text-text-secondary", children: event.notes }))] })] }, event.id));
        }) }));
}
