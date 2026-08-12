import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { apiClient, getErrorMessage } from '@/services/api';
import { BackLink, PageHeader, SectionCard } from '@/components/ui';
export function NhiemVuCreatePage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        maNhiemVu: '',
        tenNhiemVu: '',
        namKeHoach: new Date().getFullYear(),
        loaiNhiemVuId: 1,
        linhVucId: 1,
    });
    const [error, setError] = useState('');
    const mutation = useMutation({
        mutationFn: async () => {
            const res = await apiClient.post('/nhiem-vu', {
                ...formData,
                maNhiemVu: formData.maNhiemVu || undefined,
            });
            return res.data;
        },
        onSuccess: (data) => {
            navigate(`/nhiem-vu/${data.id || '1'}`);
        },
        onError: (err) => {
            setError(getErrorMessage(err, 'Lỗi tạo nhiệm vụ'));
        },
    });
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name.includes('Id') || name === 'namKeHoach' ? Number(value) : value,
        }));
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        if (!formData.tenNhiemVu) {
            setError('Vui lòng điền tên nhiệm vụ');
            return;
        }
        mutation.mutate();
    };
    return (_jsxs("div", { className: "mx-auto max-w-2xl px-8 py-8", children: [_jsx(BackLink, { to: "/nhiem-vu", label: "Danh s\u00E1ch nhi\u1EC7m v\u1EE5" }), _jsx(PageHeader, { title: "T\u1EA1o nhi\u1EC7m v\u1EE5 m\u1EDBi", description: "Kh\u1EDFi t\u1EA1o m\u1ED9t nhi\u1EC7m v\u1EE5 khoa h\u1ECDc v\u00E0 c\u00F4ng ngh\u1EC7 m\u1EDBi" }), _jsxs(SectionCard, { children: [error && (_jsxs("div", { className: "mb-5 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger", children: [_jsx(AlertCircle, { size: 16, className: "mt-0.5 flex-shrink-0" }), error] })), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "M\u00E3 nhi\u1EC7m v\u1EE5" }), _jsx("input", { type: "text", name: "maNhiemVu", value: formData.maNhiemVu, onChange: handleChange, placeholder: "VD: NV-2026-001 (\u0111\u1EC3 tr\u1ED1ng n\u1EBFu ch\u01B0a c\u00F3)", className: "input" })] }), _jsxs("div", { children: [_jsxs("label", { className: "label", children: ["T\u00EAn nhi\u1EC7m v\u1EE5 ", _jsx("span", { className: "text-danger", children: "*" })] }), _jsx("input", { type: "text", name: "tenNhiemVu", value: formData.tenNhiemVu, onChange: handleChange, placeholder: "T\u00EAn nhi\u1EC7m v\u1EE5 khoa h\u1ECDc c\u00F4ng ngh\u1EC7", className: "input" })] }), _jsxs("div", { className: "grid grid-cols-1 gap-5 sm:grid-cols-3", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "N\u0103m th\u1EF1c hi\u1EC7n" }), _jsx("input", { type: "number", name: "namKeHoach", value: formData.namKeHoach, onChange: handleChange, className: "input" })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "Lo\u1EA1i nhi\u1EC7m v\u1EE5" }), _jsxs("select", { name: "loaiNhiemVuId", value: formData.loaiNhiemVuId, onChange: handleChange, className: "input", children: [_jsx("option", { value: "1", children: "Lo\u1EA1i 1" }), _jsx("option", { value: "2", children: "Lo\u1EA1i 2" }), _jsx("option", { value: "3", children: "Lo\u1EA1i 3" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "L\u0129nh v\u1EF1c" }), _jsxs("select", { name: "linhVucId", value: formData.linhVucId, onChange: handleChange, className: "input", children: [_jsx("option", { value: "1", children: "L\u0129nh v\u1EF1c 1" }), _jsx("option", { value: "2", children: "L\u0129nh v\u1EF1c 2" }), _jsx("option", { value: "3", children: "L\u0129nh v\u1EF1c 3" })] })] })] }), _jsxs("div", { className: "flex gap-3 border-t border-border pt-5", children: [_jsx("button", { type: "submit", disabled: mutation.isPending, className: "btn-primary btn-md", children: mutation.isPending ? 'Đang tạo...' : 'Tạo nhiệm vụ' }), _jsx("button", { type: "button", onClick: () => navigate('/nhiem-vu'), className: "btn-secondary btn-md", children: "H\u1EE7y" })] })] })] })] }));
}
