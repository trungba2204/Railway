import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { ClipboardCheck, UserPlus, AlertCircle, Users2 } from 'lucide-react';
import { apiClient, hoiDongService, caNhanService, getErrorMessage } from '@/services/api';
import { FileAttachments } from '@/components/FileAttachments';
import { AuditHistory } from '@/components/AuditHistory';
import { BackLink, PageHeader, StatusBadge, LoadingState, ErrorState, EmptyState, SectionCard, Field, FieldGrid, } from '@/components/ui';
const statusMeta = {
    DA_THANH_LAP: { label: 'Đã thành lập', tone: 'info' },
    DA_HOP: { label: 'Đã họp', tone: 'success' },
    HOAN_THANH: { label: 'Hoàn thành', tone: 'neutral' },
};
export function HoiDongDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [ketLuan, setKetLuan] = useState('');
    const [showConclude, setShowConclude] = useState(false);
    const [showAddMember, setShowAddMember] = useState(false);
    const [searchHoTen, setSearchHoTen] = useState('');
    const [selectedCaNhanId, setSelectedCaNhanId] = useState('');
    const [selectedVaiTroId, setSelectedVaiTroId] = useState('');
    const [addMemberError, setAddMemberError] = useState('');
    const { data: hoiDong, isLoading, error, refetch } = useQuery({
        queryKey: ['hoi-dong', id],
        queryFn: async () => {
            const res = await apiClient.get(`/hoidong/${id}`);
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
    const concludeMutation = useMutation({
        mutationFn: async () => {
            await apiClient.put(`/hoidong/${id}/conclude`, {
                ketLuan,
            });
        },
        onSuccess: () => {
            setKetLuan('');
            setShowConclude(false);
            refetch();
        },
    });
    const removeMemberMutation = useMutation({
        mutationFn: async (memberId) => {
            await apiClient.delete(`/hoidong/${id}/remove-member/${memberId}`);
        },
        onSuccess: () => {
            refetch();
        },
    });
    const { data: caNhanOptions = [] } = useQuery({
        queryKey: ['ca-nhan', searchHoTen],
        queryFn: async () => {
            const res = await caNhanService.getAll(searchHoTen || undefined);
            return res.data;
        },
        enabled: showAddMember,
    });
    const { data: vaiTroOptions = [] } = useQuery({
        queryKey: ['vai-tro-hoi-dong'],
        queryFn: async () => {
            const res = await hoiDongService.getVaiTroList();
            return res.data;
        },
        enabled: showAddMember,
    });
    const addMemberMutation = useMutation({
        mutationFn: async () => {
            await hoiDongService.addMember(Number(id), {
                caNhanId: selectedCaNhanId,
                vaiTroId: selectedVaiTroId,
            });
        },
        onSuccess: () => {
            setShowAddMember(false);
            setSelectedCaNhanId('');
            setSelectedVaiTroId('');
            setSearchHoTen('');
            setAddMemberError('');
            refetch();
        },
        onError: (err) => {
            setAddMemberError(getErrorMessage(err, 'Lỗi thêm thành viên'));
        },
    });
    const handleAddMember = () => {
        setAddMemberError('');
        if (!selectedCaNhanId || !selectedVaiTroId) {
            setAddMemberError('Vui lòng chọn cá nhân và vai trò');
            return;
        }
        addMemberMutation.mutate();
    };
    if (isLoading)
        return (_jsx("div", { className: "mx-auto max-w-4xl px-8 py-8", children: _jsx(LoadingState, {}) }));
    if (error)
        return (_jsx("div", { className: "mx-auto max-w-4xl px-8 py-8", children: _jsx(ErrorState, { message: "Kh\u00F4ng th\u1EC3 t\u1EA3i th\u00F4ng tin h\u1ED9i \u0111\u1ED3ng." }) }));
    if (!hoiDong)
        return null;
    const meta = statusMeta[hoiDong.trangThai] ?? { label: hoiDong.trangThai, tone: 'neutral' };
    const loaiTen = loaiOptions.find((l) => l.id === hoiDong.loaiHoiDongId)?.ten;
    return (_jsxs("div", { className: "mx-auto max-w-4xl px-8 py-8", children: [_jsx(BackLink, { to: "/hoi-dong", label: "Danh s\u00E1ch h\u1ED9i \u0111\u1ED3ng" }), _jsx(PageHeader, { title: loaiTen || `Hội đồng #${hoiDong.id}`, description: hoiDong.chuyenNganh ? `Chuyên ngành: ${hoiDong.chuyenNganh}` : `Mã hội đồng #${hoiDong.id}`, action: _jsx(StatusBadge, { label: meta.label, tone: meta.tone }) }), _jsxs("div", { className: "space-y-5", children: [_jsxs(SectionCard, { title: "Th\u00F4ng tin chung", action: hoiDong.trangThai === 'DA_THANH_LAP' && (_jsxs("div", { className: "flex gap-2", children: [_jsxs("button", { onClick: () => navigate(`/hoi-dong/${id}/cham-diem`), className: "btn-secondary btn-sm", children: [_jsx(ClipboardCheck, { size: 14 }), "Ch\u1EA5m \u0111i\u1EC3m"] }), _jsx("button", { onClick: () => setShowConclude(true), className: "btn-primary btn-sm", children: "K\u1EBFt th\u00FAc h\u1ED9i \u0111\u1ED3ng" })] })), children: [_jsxs(FieldGrid, { children: [_jsx(Field, { label: "Chuy\u00EAn ng\u00E0nh", children: hoiDong.chuyenNganh || '—' }), _jsx(Field, { label: "N\u0103m", children: hoiDong.nam || '—' }), hoiDong.ketLuan && (_jsx(Field, { label: "K\u1EBFt lu\u1EADn", span: 2, children: _jsx("p", { className: "rounded border border-warning-light bg-warning-light px-3 py-2 text-body-sm", children: hoiDong.ketLuan }) }))] }), showConclude && (_jsxs("div", { className: "mt-5 rounded border border-primary-light bg-primary-light p-4", children: [_jsx("p", { className: "mb-2 text-h3 text-text-primary", children: "K\u1EBFt th\u00FAc h\u1ED9i \u0111\u1ED3ng" }), _jsx("textarea", { value: ketLuan, onChange: (e) => setKetLuan(e.target.value), placeholder: "Nh\u1EADp k\u1EBFt lu\u1EADn c\u1EE7a h\u1ED9i \u0111\u1ED3ng...", className: "input mb-3", rows: 4 }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => concludeMutation.mutate(), disabled: concludeMutation.isPending, className: "btn-primary btn-sm", children: concludeMutation.isPending ? 'Đang xử lý...' : 'Xác nhận' }), _jsx("button", { onClick: () => {
                                                    setShowConclude(false);
                                                    setKetLuan('');
                                                }, className: "btn-secondary btn-sm", children: "H\u1EE7y" })] })] }))] }), _jsxs(SectionCard, { title: `Thành viên hội đồng (${hoiDong.thanhVien.length})`, action: hoiDong.trangThai === 'DA_THANH_LAP' && (_jsxs("button", { onClick: () => setShowAddMember(true), className: "btn-secondary btn-sm", children: [_jsx(UserPlus, { size: 14 }), "Th\u00EAm th\u00E0nh vi\u00EAn"] })), children: [showAddMember && (_jsxs("div", { className: "mb-5 rounded border border-primary-light bg-primary-light p-4", children: [_jsx("p", { className: "mb-3 text-h3 text-text-primary", children: "Th\u00EAm th\u00E0nh vi\u00EAn h\u1ED9i \u0111\u1ED3ng" }), addMemberError && (_jsxs("div", { className: "mb-3 flex items-start gap-2 rounded border border-danger-light bg-surface px-3 py-2 text-body-sm text-danger", children: [_jsx(AlertCircle, { size: 15, className: "mt-0.5 flex-shrink-0" }), addMemberError] })), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "T\u00ECm c\u00E1 nh\u00E2n" }), _jsx("input", { type: "text", value: searchHoTen, onChange: (e) => setSearchHoTen(e.target.value), placeholder: "Nh\u1EADp h\u1ECD t\u00EAn...", className: "input mb-2" }), _jsxs("select", { value: selectedCaNhanId, onChange: (e) => setSelectedCaNhanId(e.target.value ? Number(e.target.value) : ''), className: "input", children: [_jsx("option", { value: "", children: "-- Ch\u1ECDn c\u00E1 nh\u00E2n --" }), caNhanOptions.map((cn) => (_jsxs("option", { value: cn.id, children: [cn.hoTen, cn.hocVi ? ` (${cn.hocVi})` : '', cn.email ? ` - ${cn.email}` : ''] }, cn.id)))] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Vai tr\u00F2" }), _jsxs("select", { value: selectedVaiTroId, onChange: (e) => setSelectedVaiTroId(e.target.value ? Number(e.target.value) : ''), className: "input", children: [_jsx("option", { value: "", children: "-- Ch\u1ECDn vai tr\u00F2 --" }), vaiTroOptions.map((vt) => (_jsx("option", { value: vt.id, children: vt.ten }, vt.id)))] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: handleAddMember, disabled: addMemberMutation.isPending, className: "btn-primary btn-sm", children: addMemberMutation.isPending ? 'Đang thêm...' : 'Thêm thành viên' }), _jsx("button", { onClick: () => {
                                                            setShowAddMember(false);
                                                            setSelectedCaNhanId('');
                                                            setSelectedVaiTroId('');
                                                            setSearchHoTen('');
                                                            setAddMemberError('');
                                                        }, className: "btn-secondary btn-sm", children: "H\u1EE7y" })] })] })] })), hoiDong.thanhVien.length === 0 ? (_jsx(EmptyState, { icon: Users2, title: "Ch\u01B0a c\u00F3 th\u00E0nh vi\u00EAn n\u00E0o" })) : (_jsx("div", { className: "-mx-6 overflow-x-auto", children: _jsxs("table", { className: "w-full text-left", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-border", children: [_jsx("th", { className: "px-6 py-2.5 text-label text-text-muted", children: "H\u1ECD t\u00EAn" }), _jsx("th", { className: "px-6 py-2.5 text-label text-text-muted", children: "Vai tr\u00F2" }), _jsx("th", { className: "px-6 py-2.5 text-label text-text-muted", children: "V\u1EAFng m\u1EB7t" }), _jsx("th", { className: "px-6 py-2.5 text-label text-text-muted", children: "L\u00FD do" }), _jsx("th", { className: "px-6 py-2.5" })] }) }), _jsx("tbody", { children: hoiDong.thanhVien.map((tv) => (_jsxs("tr", { className: "border-b border-border last:border-0", children: [_jsx("td", { className: "px-6 py-3 text-body text-text-primary", children: tv.caNhanHoTen }), _jsx("td", { className: "px-6 py-3 text-body-sm text-text-secondary", children: tv.vaiTroTen }), _jsx("td", { className: "px-6 py-3", children: tv.vangMat ? (_jsx(StatusBadge, { label: "V\u1EAFng m\u1EB7t", tone: "warning" })) : (_jsx("span", { className: "text-body-sm text-text-muted", children: "\u2014" })) }), _jsx("td", { className: "px-6 py-3 text-body-sm text-text-secondary", children: tv.lyDoVangMat || '—' }), _jsx("td", { className: "px-6 py-3 text-right", children: _jsx("button", { onClick: () => removeMemberMutation.mutate(tv.id), disabled: removeMemberMutation.isPending, className: "text-body-sm font-medium text-danger hover:underline", children: "X\u00F3a" }) })] }, tv.id))) })] }) }))] }), _jsx(FileAttachments, { entityType: "HoiDong", entityId: Number(id) }), _jsx(AuditHistory, { entityType: "HoiDong", entityId: Number(id) })] })] }));
}
