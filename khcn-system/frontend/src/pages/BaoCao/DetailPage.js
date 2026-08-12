import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Check } from 'lucide-react';
import { baoCaoService } from '@/services/api';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { FileAttachments } from '@/components/FileAttachments';
import { AuditHistory } from '@/components/AuditHistory';
import { BackLink, PageHeader, StatusBadge, LoadingState, ErrorState, SectionCard, Field, FieldGrid, } from '@/components/ui';
const statusMeta = {
    DU_THAO: { label: 'Dự thảo', tone: 'neutral' },
    DA_GUI: { label: 'Đã gửi duyệt', tone: 'warning' },
    DA_DUYET: { label: 'Đã duyệt', tone: 'success' },
};
const workflowSteps = [
    { key: 'DU_THAO', label: 'Dự thảo' },
    { key: 'DA_GUI', label: 'Gửi duyệt' },
    { key: 'DA_DUYET', label: 'Đã duyệt' },
];
function WorkflowSteps({ current }) {
    const currentIndex = workflowSteps.findIndex((s) => s.key === current);
    return (_jsx("div", { className: "flex items-center", children: workflowSteps.map((step, index) => {
            const done = index < currentIndex;
            const active = index === currentIndex;
            return (_jsxs("div", { className: "flex flex-1 items-center last:flex-none", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("div", { className: `flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-caption font-semibold ${done
                                    ? 'bg-success text-white'
                                    : active
                                        ? 'border-2 border-primary text-primary'
                                        : 'border border-border text-text-muted'}`, children: done ? _jsx(Check, { size: 13 }) : index + 1 }), _jsx("span", { className: `text-body-sm ${active ? 'font-semibold text-text-primary' : 'text-text-secondary'}`, children: step.label })] }), index < workflowSteps.length - 1 && (_jsx("div", { className: `mx-3 h-px flex-1 ${done ? 'bg-success' : 'bg-border'}` }))] }, step.key));
        }) }));
}
export function BaoCaoDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({});
    const { data: baoCao, isLoading, error, refetch } = useQuery({
        queryKey: ['bao-cao', id],
        queryFn: async () => {
            const res = await baoCaoService.getById(Number(id));
            return res.data;
        },
    });
    const updateMutation = useMutation({
        mutationFn: async () => {
            await baoCaoService.update(Number(id), editData);
        },
        onSuccess: () => {
            setIsEditing(false);
            refetch();
        },
    });
    const submitMutation = useMutation({
        mutationFn: async () => {
            await baoCaoService.submit(Number(id));
        },
        onSuccess: () => {
            refetch();
        },
    });
    const approveMutation = useMutation({
        mutationFn: async () => {
            await baoCaoService.approve(Number(id));
        },
        onSuccess: () => {
            refetch();
        },
    });
    const deleteMutation = useMutation({
        mutationFn: async () => {
            await baoCaoService.delete(Number(id));
        },
        onSuccess: () => {
            navigate(-1);
        },
    });
    if (isLoading)
        return (_jsx("div", { className: "mx-auto max-w-4xl px-8 py-8", children: _jsx(LoadingState, {}) }));
    if (error)
        return (_jsx("div", { className: "mx-auto max-w-4xl px-8 py-8", children: _jsx(ErrorState, { message: "Kh\u00F4ng th\u1EC3 t\u1EA3i th\u00F4ng tin b\u00E1o c\u00E1o." }) }));
    if (!baoCao)
        return null;
    const meta = statusMeta[baoCao.trangThai] ?? { label: baoCao.trangThai, tone: 'neutral' };
    return (_jsxs("div", { className: "mx-auto max-w-4xl px-8 py-8", children: [_jsx(BackLink, { label: "Quay l\u1EA1i" }), _jsx(PageHeader, { title: baoCao.tieuDe || `Báo cáo #${id}`, description: `Kỳ báo cáo: ${baoCao.kyBaoCao || 'Chưa xác định'}`, action: _jsx(StatusBadge, { label: meta.label, tone: meta.tone }) }), _jsxs("div", { className: "space-y-5", children: [_jsx(SectionCard, { children: _jsx(WorkflowSteps, { current: baoCao.trangThai }) }), _jsxs(SectionCard, { title: "Th\u00F4ng tin chung", children: [_jsxs(FieldGrid, { children: [_jsx(Field, { label: "Lo\u1EA1i b\u00E1o c\u00E1o", children: baoCao.loaiBaoCao || '—' }), _jsx(Field, { label: "T\u1EA1o l\u00FAc", children: formatDistanceToNow(new Date(baoCao.createdAt), { locale: vi, addSuffix: true }) })] }), _jsx("div", { className: "mt-5 border-t border-border pt-5", children: isEditing ? (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Ti\u00EAu \u0111\u1EC1" }), _jsx("input", { type: "text", value: editData.tieuDe || '', onChange: (e) => setEditData({ ...editData, tieuDe: e.target.value }), className: "input" })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "N\u1ED9i dung" }), _jsx("textarea", { value: editData.noiDung || '', onChange: (e) => setEditData({ ...editData, noiDung: e.target.value }), className: "input", rows: 6 })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => updateMutation.mutate(), disabled: updateMutation.isPending, className: "btn-primary btn-sm", children: updateMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi' }), _jsx("button", { onClick: () => setIsEditing(false), className: "btn-secondary btn-sm", children: "H\u1EE7y" })] })] })) : (_jsxs(_Fragment, { children: [_jsx("p", { className: "label mb-2", children: "N\u1ED9i dung" }), _jsx("p", { className: "whitespace-pre-wrap rounded border border-border bg-background p-4 text-body text-text-primary", children: baoCao.noiDung || 'Chưa có nội dung' }), baoCao.trangThai === 'DU_THAO' && (_jsxs("div", { className: "mt-4 flex gap-2", children: [_jsx("button", { onClick: () => {
                                                        setEditData(baoCao);
                                                        setIsEditing(true);
                                                    }, className: "btn-secondary btn-sm", children: "Ch\u1EC9nh s\u1EEDa" }), _jsx("button", { onClick: () => submitMutation.mutate(), disabled: submitMutation.isPending, className: "btn-primary btn-sm", children: submitMutation.isPending ? 'Đang gửi...' : 'Gửi duyệt' }), _jsx("button", { onClick: () => deleteMutation.mutate(), disabled: deleteMutation.isPending, className: "btn-danger btn-sm", children: "X\u00F3a" })] })), baoCao.trangThai === 'DA_GUI' && (_jsx("div", { className: "mt-4", children: _jsx("button", { onClick: () => approveMutation.mutate(), disabled: approveMutation.isPending, className: "btn-primary btn-sm", children: approveMutation.isPending ? 'Đang duyệt...' : 'Phê duyệt báo cáo' }) }))] })) })] }), _jsx(FileAttachments, { entityType: "BaoCao", entityId: Number(id) }), _jsx(AuditHistory, { entityType: "BaoCao", entityId: Number(id) })] })] }));
}
