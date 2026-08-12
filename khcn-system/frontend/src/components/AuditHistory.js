import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ChevronDown, History } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { auditLogService } from '@/services/api';
import { StatusBadge } from '@/components/ui';
const actionMeta = {
    CREATE: { label: 'Tạo mới', tone: 'success' },
    UPDATE: { label: 'Cập nhật', tone: 'info' },
    DELETE: { label: 'Xóa', tone: 'danger' },
};
function diffFields(oldJson, newJson) {
    const oldObj = oldJson ? JSON.parse(oldJson) : {};
    const newObj = newJson ? JSON.parse(newJson) : {};
    const keys = new Set([...Object.keys(oldObj), ...Object.keys(newObj)]);
    const diffs = [];
    keys.forEach((key) => {
        if (key === 'UpdatedAt' || key === 'CreatedAt')
            return;
        const from = oldObj[key];
        const to = newObj[key];
        if (JSON.stringify(from) !== JSON.stringify(to)) {
            diffs.push({ field: key, from, to });
        }
    });
    return diffs;
}
export function AuditHistory({ entityType, entityId }) {
    const [expanded, setExpanded] = useState(null);
    const { data: entries = [], isLoading } = useQuery({
        queryKey: ['audit-log', entityType, entityId],
        queryFn: async () => {
            const res = await auditLogService.getByEntity(entityType, entityId);
            return res.data;
        },
    });
    if (isLoading)
        return null;
    if (entries.length === 0)
        return null;
    return (_jsxs("section", { className: "card p-6", children: [_jsxs("div", { className: "mb-5 flex items-center gap-2", children: [_jsx(History, { size: 17, strokeWidth: 1.75, className: "text-text-muted" }), _jsxs("h2", { className: "text-h2 text-text-primary", children: ["L\u1ECBch s\u1EED thao t\u00E1c (", entries.length, ")"] })] }), _jsx("div", { className: "space-y-2", children: entries.map((entry) => {
                    const diffs = entry.hanhDong === 'UPDATE' ? diffFields(entry.giaTriCu, entry.giaTriMoi) : [];
                    const isExpanded = expanded === entry.id;
                    const meta = actionMeta[entry.hanhDong] ?? { label: entry.hanhDong, tone: 'neutral' };
                    const canExpand = diffs.length > 0;
                    return (_jsxs("div", { className: "rounded border border-border px-4 py-3", children: [_jsxs("button", { onClick: () => canExpand && setExpanded(isExpanded ? null : entry.id), className: `flex w-full items-center justify-between gap-3 text-left ${canExpand ? 'cursor-pointer' : 'cursor-default'}`, children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(StatusBadge, { label: meta.label, tone: meta.tone }), _jsx("span", { className: "text-body-sm text-text-secondary", children: formatDistanceToNow(new Date(entry.thucHienLuc), { locale: vi, addSuffix: true }) }), entry.thucHienBoi && (_jsxs("span", { className: "text-caption text-text-muted", children: ["Ng\u01B0\u1EDDi d\u00F9ng #", entry.thucHienBoi] }))] }), canExpand && (_jsxs("span", { className: "flex items-center gap-1 text-body-sm text-primary", children: [diffs.length, " thay \u0111\u1ED5i", _jsx(ChevronDown, { size: 14, className: `transition-transform ${isExpanded ? 'rotate-180' : ''}` })] }))] }), isExpanded && diffs.length > 0 && (_jsx("div", { className: "mt-3 space-y-1.5 border-t border-border pt-3", children: diffs.map((d) => (_jsxs("div", { className: "flex gap-2 text-body-sm", children: [_jsx("span", { className: "min-w-[120px] font-medium text-text-secondary", children: d.field }), _jsx("span", { className: "text-danger line-through", children: String(d.from ?? '(trống)') }), _jsx("span", { className: "text-text-muted", children: "\u2192" }), _jsx("span", { className: "text-success", children: String(d.to ?? '(trống)') })] }, d.field))) }))] }, entry.id));
                }) })] }));
}
