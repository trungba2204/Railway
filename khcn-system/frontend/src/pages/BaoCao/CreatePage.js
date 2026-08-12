import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { baoCaoService, getErrorMessage } from '@/services/api';
import { BackLink, PageHeader, SectionCard } from '@/components/ui';
const loaiBaoCaoOptions = [
    { value: 'BAO_CAO_THUONG_KY', label: 'Báo cáo định kỳ' },
    { value: 'BAO_CAO_TIEN_DO', label: 'Báo cáo tiến độ' },
    { value: 'BAO_CAO_KET_QUA', label: 'Báo cáo kết quả' },
    { value: 'BAO_CAO_DOT_XUAT', label: 'Báo cáo đột xuất' },
];
export function BaoCaoCreatePage() {
    const { nhiemVuId } = useParams();
    const navigate = useNavigate();
    const [tieuDe, setTieuDe] = useState('');
    const [loaiBaoCao, setLoaiBaoCao] = useState('BAO_CAO_THUONG_KY');
    const [kyBaoCao, setKyBaoCao] = useState('');
    const [noiDung, setNoiDung] = useState('');
    const [error, setError] = useState('');
    const mutation = useMutation({
        mutationFn: async () => {
            const res = await baoCaoService.create({
                nhiemVuId: Number(nhiemVuId),
                loaiBaoCao,
                tieuDe: tieuDe || undefined,
                kyBaoCao: kyBaoCao || undefined,
                noiDung: noiDung || undefined,
            });
            return res.data;
        },
        onSuccess: (data) => {
            navigate(`/bao-cao/${data.id}`);
        },
        onError: (err) => {
            setError(getErrorMessage(err, 'Lỗi tạo báo cáo'));
        },
    });
    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        if (!tieuDe) {
            setError('Vui lòng nhập tiêu đề báo cáo');
            return;
        }
        mutation.mutate();
    };
    return (_jsxs("div", { className: "mx-auto max-w-2xl px-8 py-8", children: [_jsx(BackLink, { to: `/nhiem-vu/${nhiemVuId}/bao-cao`, label: "Danh s\u00E1ch b\u00E1o c\u00E1o" }), _jsx(PageHeader, { title: "T\u1EA1o b\u00E1o c\u00E1o m\u1EDBi", description: "L\u1EADp b\u00E1o c\u00E1o cho nhi\u1EC7m v\u1EE5 khoa h\u1ECDc v\u00E0 c\u00F4ng ngh\u1EC7" }), _jsxs(SectionCard, { children: [error && (_jsxs("div", { className: "mb-5 flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger", children: [_jsx(AlertCircle, { size: 16, className: "mt-0.5 flex-shrink-0" }), error] })), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [_jsxs("div", { children: [_jsxs("label", { className: "label", children: ["Ti\u00EAu \u0111\u1EC1 ", _jsx("span", { className: "text-danger", children: "*" })] }), _jsx("input", { type: "text", value: tieuDe, onChange: (e) => setTieuDe(e.target.value), placeholder: "Ti\u00EAu \u0111\u1EC1 b\u00E1o c\u00E1o", className: "input" })] }), _jsxs("div", { className: "grid grid-cols-1 gap-5 sm:grid-cols-2", children: [_jsxs("div", { children: [_jsx("label", { className: "label", children: "Lo\u1EA1i b\u00E1o c\u00E1o" }), _jsx("select", { value: loaiBaoCao, onChange: (e) => setLoaiBaoCao(e.target.value), className: "input", children: loaiBaoCaoOptions.map((opt) => (_jsx("option", { value: opt.value, children: opt.label }, opt.value))) })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "K\u1EF3 b\u00E1o c\u00E1o" }), _jsx("input", { type: "date", value: kyBaoCao, onChange: (e) => setKyBaoCao(e.target.value), className: "input" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "label", children: "N\u1ED9i dung" }), _jsx("textarea", { value: noiDung, onChange: (e) => setNoiDung(e.target.value), placeholder: "N\u1ED9i dung b\u00E1o c\u00E1o...", className: "input", rows: 8 })] }), _jsxs("div", { className: "flex gap-3 border-t border-border pt-5", children: [_jsx("button", { type: "submit", disabled: mutation.isPending, className: "btn-primary btn-md", children: mutation.isPending ? 'Đang tạo...' : 'Tạo báo cáo' }), _jsx("button", { type: "button", onClick: () => navigate(`/nhiem-vu/${nhiemVuId}/bao-cao`), className: "btn-secondary btn-md", children: "H\u1EE7y" })] })] })] })] }));
}
