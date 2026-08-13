import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { baiVietService, getErrorMessage } from '@/services/api';
import { BackLink, PageHeader, StatusBadge, LoadingState, ErrorState, SectionCard, Field, FieldGrid, Button } from '@/components/ui';
const statusMeta = {
    NHAP: { label: 'Nháp', tone: 'neutral' },
    CHO_DUYET: { label: 'Chờ duyệt', tone: 'warning' },
    DA_DANG: { label: 'Đã đăng', tone: 'success' },
    TU_CHOI: { label: 'Bị từ chối', tone: 'danger' },
};
export function NewsDetailPage() {
    const { id } = useParams();
    const queryClient = useQueryClient();
    const [actionError, setActionError] = useState('');
    const [showReject, setShowReject] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const { data: article, isLoading, error } = useQuery({
        queryKey: ['bai-viet', id],
        queryFn: async () => (await baiVietService.getById(Number(id))).data,
    });
    const invalidate = () => queryClient.invalidateQueries({ queryKey: ['bai-viet', id] });
    const submitMutation = useMutation({
        mutationFn: () => baiVietService.submit(Number(id)),
        onSuccess: invalidate,
        onError: (err) => setActionError(getErrorMessage(err, 'Không thể gửi duyệt bài viết')),
    });
    const approveMutation = useMutation({
        mutationFn: () => baiVietService.approve(Number(id)),
        onSuccess: invalidate,
        onError: (err) => setActionError(getErrorMessage(err, 'Không thể duyệt bài viết')),
    });
    const rejectMutation = useMutation({
        mutationFn: () => baiVietService.reject(Number(id), rejectReason),
        onSuccess: () => {
            setShowReject(false);
            setRejectReason('');
            invalidate();
        },
        onError: (err) => setActionError(getErrorMessage(err, 'Không thể từ chối bài viết')),
    });
    if (isLoading)
        return (_jsx("div", { className: "mx-auto max-w-3xl px-8 py-8", children: _jsx(LoadingState, {}) }));
    if (error || !article)
        return (_jsx("div", { className: "mx-auto max-w-3xl px-8 py-8", children: _jsx(ErrorState, { message: "Kh\u00F4ng th\u1EC3 t\u1EA3i b\u00E0i vi\u1EBFt." }) }));
    const meta = statusMeta[article.trangThai] ?? { label: article.trangThai, tone: 'neutral' };
    return (_jsxs("div", { className: "mx-auto max-w-3xl px-8 py-8", children: [_jsx(BackLink, { to: "/tin-tuc", label: "Danh s\u00E1ch tin t\u1EE9c" }), _jsx(PageHeader, { title: article.tieuDe, description: `${article.danhMucTen ?? ''} · Tác giả: ${article.tacGiaHoTen ?? '—'}`, action: _jsx(StatusBadge, { label: meta.label, tone: meta.tone }) }), _jsx("div", { className: "space-y-5", children: _jsxs(SectionCard, { children: [_jsxs(FieldGrid, { children: [_jsx(Field, { label: "T\u00F3m t\u1EAFt", span: 2, children: article.tomTat }), article.lyDoTuChoi && (_jsx(Field, { label: "L\u00FD do t\u1EEB ch\u1ED1i", span: 2, children: _jsx("p", { className: "rounded border border-danger-light bg-danger-light px-3 py-2 text-body-sm text-danger", children: article.lyDoTuChoi }) }))] }), _jsx("div", { className: "mt-5 border-t border-border pt-5", children: _jsx("p", { className: "whitespace-pre-line text-body text-text-primary", children: article.noiDung }) }), actionError && (_jsxs("div", { className: "mt-5 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger", children: [_jsx(AlertCircle, { size: 16, className: "mt-0.5 flex-shrink-0" }), actionError] })), _jsxs("div", { className: "mt-5 flex flex-wrap gap-2 border-t border-border pt-5", children: [(article.trangThai === 'NHAP' || article.trangThai === 'TU_CHOI') && (_jsx(Button, { size: "sm", loading: submitMutation.isPending, onClick: () => submitMutation.mutate(), children: "G\u1EEDi duy\u1EC7t" })), article.trangThai === 'CHO_DUYET' && (_jsxs(_Fragment, { children: [_jsx(Button, { size: "sm", loading: approveMutation.isPending, onClick: () => approveMutation.mutate(), children: "Duy\u1EC7t \u0111\u0103ng" }), _jsx(Button, { size: "sm", variant: "danger", onClick: () => setShowReject(true), children: "T\u1EEB ch\u1ED1i" })] }))] }), showReject && (_jsxs("div", { className: "mt-4 rounded border border-danger-light bg-danger-light p-4", children: [_jsx("p", { className: "mb-2 text-h3 text-text-primary", children: "T\u1EEB ch\u1ED1i b\u00E0i vi\u1EBFt" }), _jsx("textarea", { value: rejectReason, onChange: (e) => setRejectReason(e.target.value), placeholder: "Nh\u1EADp l\u00FD do t\u1EEB ch\u1ED1i...", className: "input mb-3", rows: 3 }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { size: "sm", variant: "danger", loading: rejectMutation.isPending, onClick: () => rejectMutation.mutate(), children: "X\u00E1c nh\u1EADn t\u1EEB ch\u1ED1i" }), _jsx(Button, { size: "sm", variant: "secondary", onClick: () => setShowReject(false), children: "H\u1EE7y" })] })] }))] }) })] }));
}
