import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { baiVietService, getErrorMessage } from '@/services/api';
import { BackLink, PageHeader, SectionCard, Button } from '@/components/ui';
export function NewsCreatePage() {
    const navigate = useNavigate();
    const [tieuDe, setTieuDe] = useState('');
    const [danhMucId, setDanhMucId] = useState('');
    const [tomTat, setTomTat] = useState('');
    const [noiDung, setNoiDung] = useState('');
    const [error, setError] = useState('');
    const { data: categories = [] } = useQuery({
        queryKey: ['bai-viet-danh-muc'],
        queryFn: () => baiVietService.getCategories(),
        select: (res) => res.data,
    });
    const mutation = useMutation({
        mutationFn: () => baiVietService.create({
            tieuDe,
            danhMucId: Number(danhMucId),
            tomTat,
            noiDung,
        }),
        onSuccess: (res) => navigate(`/tin-tuc/${res.data.id}`),
        onError: (err) => setError(getErrorMessage(err, 'Lỗi tạo bài viết')),
    });
    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        if (!tieuDe || !danhMucId || !tomTat || !noiDung) {
            setError('Vui lòng điền đầy đủ thông tin');
            return;
        }
        mutation.mutate();
    };
    return (_jsxs("div", { className: "mx-auto max-w-2xl px-8 py-8", children: [_jsx(BackLink, { to: "/tin-tuc", label: "Danh s\u00E1ch tin t\u1EE9c" }), _jsx(PageHeader, { title: "Vi\u1EBFt b\u00E0i m\u1EDBi", description: "So\u1EA1n b\u00E0i vi\u1EBFt tin t\u1EE9c, g\u1EEDi duy\u1EC7t tr\u01B0\u1EDBc khi \u0111\u0103ng c\u00F4ng khai" }), _jsxs(SectionCard, { children: [error && (_jsxs("div", { className: "mb-5 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger", children: [_jsx(AlertCircle, { size: 16, className: "mt-0.5 flex-shrink-0" }), error] })), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [_jsxs("div", { children: [_jsxs("label", { className: "label", children: ["Ti\u00EAu \u0111\u1EC1 ", _jsx("span", { className: "text-danger", children: "*" })] }), _jsx("input", { type: "text", value: tieuDe, onChange: (e) => setTieuDe(e.target.value), className: "input", placeholder: "Ti\u00EAu \u0111\u1EC1 b\u00E0i vi\u1EBFt" })] }), _jsxs("div", { children: [_jsxs("label", { className: "label", children: ["Danh m\u1EE5c ", _jsx("span", { className: "text-danger", children: "*" })] }), _jsxs("select", { value: danhMucId, onChange: (e) => setDanhMucId(e.target.value ? Number(e.target.value) : ''), className: "input", children: [_jsx("option", { value: "", children: "-- Ch\u1ECDn danh m\u1EE5c --" }), categories.map((c) => (_jsx("option", { value: c.id, children: c.ten }, c.id)))] })] }), _jsxs("div", { children: [_jsxs("label", { className: "label", children: ["T\u00F3m t\u1EAFt ", _jsx("span", { className: "text-danger", children: "*" })] }), _jsx("textarea", { value: tomTat, onChange: (e) => setTomTat(e.target.value), className: "input", rows: 2, placeholder: "T\u00F3m t\u1EAFt ng\u1EAFn g\u1ECDn n\u1ED9i dung b\u00E0i vi\u1EBFt" })] }), _jsxs("div", { children: [_jsxs("label", { className: "label", children: ["N\u1ED9i dung ", _jsx("span", { className: "text-danger", children: "*" })] }), _jsx("textarea", { value: noiDung, onChange: (e) => setNoiDung(e.target.value), className: "input", rows: 8, placeholder: "N\u1ED9i dung b\u00E0i vi\u1EBFt" })] }), _jsxs("div", { className: "flex gap-3 border-t border-border pt-5", children: [_jsx(Button, { type: "submit", loading: mutation.isPending, children: "L\u01B0u nh\u00E1p" }), _jsx(Button, { type: "button", variant: "secondary", onClick: () => navigate('/tin-tuc'), children: "H\u1EE7y" })] })] })] })] }));
}
