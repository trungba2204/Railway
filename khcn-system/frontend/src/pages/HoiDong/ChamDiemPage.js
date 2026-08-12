import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { apiClient, phieuChamDiemService, getErrorMessage } from '@/services/api';
import { BackLink, PageHeader, LoadingState, ErrorState, EmptyState } from '@/components/ui';
import { Users2 } from 'lucide-react';
export function ChamDiemPage() {
    const { id } = useParams();
    const [editingCaNhanId, setEditingCaNhanId] = useState(null);
    const [diemNoiDung, setDiemNoiDung] = useState('');
    const [diemNangLuc, setDiemNangLuc] = useState('');
    const [tongDiem, setTongDiem] = useState('');
    const [formError, setFormError] = useState('');
    const { data: hoiDong, isLoading: loadingHoiDong, error } = useQuery({
        queryKey: ['hoi-dong', id],
        queryFn: async () => {
            const res = await apiClient.get(`/hoidong/${id}`);
            return res.data;
        },
    });
    const { data: phieuList = [], isLoading: loadingPhieu, refetch, } = useQuery({
        queryKey: ['phieu-cham-diem', id],
        queryFn: async () => {
            const res = await phieuChamDiemService.getByHoiDong(Number(id));
            return res.data;
        },
    });
    const createMutation = useMutation({
        mutationFn: async (caNhanId) => {
            await phieuChamDiemService.create({
                hoiDongId: Number(id),
                caNhanId,
                diemNoiDung: diemNoiDung ? Number(diemNoiDung) : undefined,
                diemNangLuc: diemNangLuc ? Number(diemNangLuc) : undefined,
                tongDiem: tongDiem ? Number(tongDiem) : 0,
            });
        },
        onSuccess: () => {
            resetForm();
            refetch();
        },
        onError: (err) => {
            setFormError(getErrorMessage(err, 'Lỗi lưu phiếu chấm điểm'));
        },
    });
    const updateMutation = useMutation({
        mutationFn: async (phieuId) => {
            await phieuChamDiemService.update(phieuId, {
                diemNoiDung: diemNoiDung ? Number(diemNoiDung) : undefined,
                diemNangLuc: diemNangLuc ? Number(diemNangLuc) : undefined,
                tongDiem: tongDiem ? Number(tongDiem) : 0,
            });
        },
        onSuccess: () => {
            resetForm();
            refetch();
        },
        onError: () => {
            setFormError('Lỗi cập nhật phiếu chấm điểm');
        },
    });
    const deleteMutation = useMutation({
        mutationFn: async (phieuId) => {
            await phieuChamDiemService.delete(phieuId);
        },
        onSuccess: () => {
            refetch();
        },
    });
    const resetForm = () => {
        setEditingCaNhanId(null);
        setDiemNoiDung('');
        setDiemNangLuc('');
        setTongDiem('');
        setFormError('');
    };
    const startEdit = (caNhanId, existing) => {
        setEditingCaNhanId(caNhanId);
        setDiemNoiDung(existing?.diemNoiDung != null ? String(existing.diemNoiDung) : '');
        setDiemNangLuc(existing?.diemNangLuc != null ? String(existing.diemNangLuc) : '');
        setTongDiem(existing?.tongDiem != null ? String(existing.tongDiem) : '');
        setFormError('');
    };
    const handleAutoSum = () => {
        const a = parseFloat(diemNoiDung) || 0;
        const b = parseFloat(diemNangLuc) || 0;
        setTongDiem(String(a + b));
    };
    const handleSave = (caNhanId, existing) => {
        setFormError('');
        if (!tongDiem) {
            setFormError('Vui lòng nhập tổng điểm');
            return;
        }
        if (existing) {
            updateMutation.mutate(existing.id);
        }
        else {
            createMutation.mutate(caNhanId);
        }
    };
    if (loadingHoiDong || loadingPhieu)
        return (_jsx("div", { className: "mx-auto max-w-5xl px-8 py-8", children: _jsx(LoadingState, {}) }));
    if (error || !hoiDong)
        return (_jsx("div", { className: "mx-auto max-w-5xl px-8 py-8", children: _jsx(ErrorState, { message: "Kh\u00F4ng th\u1EC3 t\u1EA3i th\u00F4ng tin h\u1ED9i \u0111\u1ED3ng." }) }));
    const phieuByCaNhan = new Map(phieuList.map((p) => [p.caNhanId, p]));
    const scoredList = phieuList.filter((p) => p.tongDiem != null);
    const averageScore = scoredList.length > 0
        ? (scoredList.reduce((sum, p) => sum + Number(p.tongDiem), 0) / scoredList.length).toFixed(2)
        : null;
    return (_jsxs("div", { className: "mx-auto max-w-5xl px-8 py-8", children: [_jsx(BackLink, { to: `/hoi-dong/${id}`, label: "Chi ti\u1EBFt h\u1ED9i \u0111\u1ED3ng" }), _jsx(PageHeader, { title: "Ch\u1EA5m \u0111i\u1EC3m h\u1ED9i \u0111\u1ED3ng", description: `Đã chấm ${phieuList.length}/${hoiDong.thanhVien.length} thành viên`, action: averageScore && (_jsxs("div", { className: "rounded border border-success-light bg-success-light px-4 py-2 text-center", children: [_jsx("p", { className: "text-caption font-medium text-success", children: "\u0110i\u1EC3m trung b\u00ECnh" }), _jsx("p", { className: "text-h1 text-success", children: averageScore })] })) }), _jsx("div", { className: "card overflow-hidden", children: hoiDong.thanhVien.length === 0 ? (_jsx(EmptyState, { icon: Users2, title: "H\u1ED9i \u0111\u1ED3ng ch\u01B0a c\u00F3 th\u00E0nh vi\u00EAn n\u00E0o" })) : (_jsxs("table", { className: "w-full text-left", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-border", children: [_jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "H\u1ECD t\u00EAn" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "Vai tr\u00F2" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "\u0110i\u1EC3m n\u1ED9i dung" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "\u0110i\u1EC3m n\u0103ng l\u1EF1c" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "T\u1ED5ng \u0111i\u1EC3m" }), _jsx("th", { className: "px-5 py-3 text-label text-text-muted", children: "H\u00E0nh \u0111\u1ED9ng" })] }) }), _jsx("tbody", { children: hoiDong.thanhVien.map((tv) => {
                                const existing = phieuByCaNhan.get(tv.caNhanId);
                                const isEditing = editingCaNhanId === tv.caNhanId;
                                return (_jsxs("tr", { className: "border-b border-border align-top last:border-0", children: [_jsx("td", { className: "px-5 py-3.5 text-body text-text-primary", children: tv.caNhanHoTen }), _jsx("td", { className: "px-5 py-3.5 text-body-sm text-text-secondary", children: tv.vaiTroTen }), isEditing ? (_jsxs(_Fragment, { children: [_jsx("td", { className: "px-5 py-3.5", children: _jsx("input", { type: "number", step: "0.1", value: diemNoiDung, onChange: (e) => setDiemNoiDung(e.target.value), onBlur: handleAutoSum, className: "input w-20 py-1.5" }) }), _jsx("td", { className: "px-5 py-3.5", children: _jsx("input", { type: "number", step: "0.1", value: diemNangLuc, onChange: (e) => setDiemNangLuc(e.target.value), onBlur: handleAutoSum, className: "input w-20 py-1.5" }) }), _jsx("td", { className: "px-5 py-3.5", children: _jsx("input", { type: "number", step: "0.1", value: tongDiem, onChange: (e) => setTongDiem(e.target.value), className: "input w-20 py-1.5 font-semibold" }) }), _jsx("td", { className: "px-5 py-3.5", children: _jsxs("div", { className: "flex flex-col gap-1.5", children: [formError && _jsx("span", { className: "text-caption text-danger", children: formError }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => handleSave(tv.caNhanId, existing), disabled: createMutation.isPending || updateMutation.isPending, className: "btn-primary btn-sm", children: "L\u01B0u" }), _jsx("button", { onClick: resetForm, className: "btn-secondary btn-sm", children: "H\u1EE7y" })] })] }) })] })) : (_jsxs(_Fragment, { children: [_jsx("td", { className: "px-5 py-3.5 text-body-sm text-text-secondary", children: existing?.diemNoiDung ?? '—' }), _jsx("td", { className: "px-5 py-3.5 text-body-sm text-text-secondary", children: existing?.diemNangLuc ?? '—' }), _jsx("td", { className: "px-5 py-3.5 font-semibold text-text-primary", children: existing ? (existing.tongDiem) : (_jsx("span", { className: "font-normal text-text-muted", children: "Ch\u01B0a ch\u1EA5m" })) }), _jsx("td", { className: "px-5 py-3.5", children: _jsxs("div", { className: "flex gap-3", children: [_jsx("button", { onClick: () => startEdit(tv.caNhanId, existing), className: "text-body-sm font-medium text-primary hover:underline", children: existing ? 'Sửa' : 'Chấm điểm' }), existing && (_jsx("button", { onClick: () => deleteMutation.mutate(existing.id), disabled: deleteMutation.isPending, className: "text-body-sm font-medium text-danger hover:underline", children: "X\u00F3a" }))] }) })] }))] }, tv.id));
                            }) })] })) })] }));
}
