import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { hoiDongService, getErrorMessage } from '@/services/api';
import { BackLink, PageHeader, SectionCard } from '@/components/ui';
export function HoiDongCreatePage() {
    const navigate = useNavigate();
    const [loaiHoiDongId, setLoaiHoiDongId] = useState('');
    const [chuyenNganh, setChuyenNganh] = useState('');
    const [nam, setNam] = useState(new Date().getFullYear());
    const [nhiemVuId, setNhiemVuId] = useState('');
    const [error, setError] = useState('');
    const { data: loaiOptions = [] } = useQuery({
        queryKey: ['loai-hoi-dong'],
        queryFn: async () => {
            const res = await hoiDongService.getLoaiList();
            return res.data;
        },
    });
    const mutation = useMutation({
        mutationFn: async () => {
            const res = await hoiDongService.create({
                loaiHoiDongId: Number(loaiHoiDongId),
                nhiemVuId: nhiemVuId ? Number(nhiemVuId) : undefined,
                chuyenNganh: chuyenNganh || undefined,
                nam,
            });
            return res.data;
        },
        onSuccess: (data) => {
            navigate(`/hoi-dong/${data.id}`);
        },
        onError: (err) => {
            setError(getErrorMessage(err, 'Lỗi tạo hội đồng'));
        },
    });
    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        if (!loaiHoiDongId) {
            setError('Vui lòng chọn loại hội đồng');
            return;
        }
        mutation.mutate();
    };
    const selectedLoai = loaiOptions.find((l) => l.id === loaiHoiDongId);
    return (_jsxs("div", { className: "mx-auto max-w-2xl px-8 py-8", children: [_jsx(BackLink, { to: "/hoi-dong", label: "Danh s\u00E1ch h\u1ED9i \u0111\u1ED3ng" }), _jsx(PageHeader, { title: "T\u1EA1o h\u1ED9i \u0111\u1ED3ng m\u1EDBi", description: "Th\u00E0nh l\u1EADp h\u1ED9i \u0111\u1ED3ng ch\u1EA5m \u0111i\u1EC3m, nghi\u1EC7m thu ho\u1EB7c t\u01B0 v\u1EA5n" }), _jsxs(SectionCard, { children: [error && (_jsxs("div", { className: "mb-5 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger", children: [_jsx(AlertCircle, { size: 16, className: "mt-0.5 flex-shrink-0" }), error] })), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [_jsxs("div", { children: [_jsxs("label", { className: "label", children: ["Lo\u1EA1i h\u1ED9i \u0111\u1ED3ng ", _jsx("span", { className: "text-danger", children: "*" })] }), _jsxs("select", { value: loaiHoiDongId, onChange: (e) => setLoaiHoiDongId(e.target.value ? Number(e.target.value) : ''), className: "input", children: [_jsx("option", { value: "", children: "-- Ch\u1ECDn lo\u1EA1i h\u1ED9i \u0111\u1ED3ng --" }), loaiOptions.map((l) => (_jsx("option", { value: l.id, children: l.ten }, l.id)))] }), selectedLoai && (_jsxs("p", { className: "mt-1.5 text-caption text-text-muted", children: ["S\u1ED1 l\u01B0\u1EE3ng th\u00E0nh vi\u00EAn: ", selectedLoai.soLuongToiThieu, " - ", selectedLoai.soLuongToiDa, " ng\u01B0\u1EDDi"] }))] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "M\u00E3 nhi\u1EC7m v\u1EE5 li\u00EAn quan (t\u00F9y ch\u1ECDn)" }), _jsx("input", { type: "number", value: nhiemVuId, onChange: (e) => setNhiemVuId(e.target.value), placeholder: "ID nhi\u1EC7m v\u1EE5 (n\u1EBFu c\u00F3)", className: "input" })] }), _jsxs("div", { className: "grid grid-cols-1 gap-5 sm:grid-cols-2", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Chuy\u00EAn ng\u00E0nh" }), _jsx("input", { type: "text", value: chuyenNganh, onChange: (e) => setChuyenNganh(e.target.value), placeholder: "VD: C\u00F4ng ngh\u1EC7 th\u00F4ng tin", className: "input" })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "N\u0103m" }), _jsx("input", { type: "number", value: nam, onChange: (e) => setNam(Number(e.target.value)), className: "input" })] })] }), _jsxs("div", { className: "flex gap-3 border-t border-border pt-5", children: [_jsx("button", { type: "submit", disabled: mutation.isPending, className: "btn-primary btn-md", children: mutation.isPending ? 'Đang tạo...' : 'Tạo hội đồng' }), _jsx("button", { type: "button", onClick: () => navigate('/hoi-dong'), className: "btn-secondary btn-md", children: "H\u1EE7y" })] })] })] })] }));
}
