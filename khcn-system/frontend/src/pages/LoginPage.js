import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { authService, getErrorMessage } from '@/services/api';
export default function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await authService.login({ username, password });
            login(res.data.token);
            navigate('/dashboard');
        }
        catch (err) {
            setError(getErrorMessage(err, 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.'));
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: _jsxs("div", { className: "w-full max-w-[400px]", children: [_jsxs("div", { className: "mb-8 flex flex-col items-center text-center", children: [_jsx("div", { className: "mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-primary text-white", children: _jsx(Landmark, { size: 22, strokeWidth: 2 }) }), _jsx("h1", { className: "text-h1 text-text-primary", children: "H\u1EC7 th\u1ED1ng Qu\u1EA3n l\u00FD KHCN" }), _jsx("p", { className: "mt-1 text-body-sm text-text-secondary", children: "T\u1ED5ng c\u00F4ng ty \u0110\u01B0\u1EDDng s\u1EAFt Vi\u1EC7t Nam" })] }), _jsx("div", { className: "card p-7", children: _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", noValidate: true, children: [_jsxs("div", { children: [_jsx("label", { htmlFor: "username", className: "label", children: "T\u00EAn \u0111\u0103ng nh\u1EADp" }), _jsx("input", { id: "username", type: "text", value: username, onChange: (e) => setUsername(e.target.value), className: "input", placeholder: "Nh\u1EADp t\u00EAn \u0111\u0103ng nh\u1EADp", disabled: loading, autoComplete: "username" })] }), _jsxs("div", { children: [_jsx("label", { htmlFor: "password", className: "label", children: "M\u1EADt kh\u1EA9u" }), _jsx("input", { id: "password", type: "password", value: password, onChange: (e) => setPassword(e.target.value), className: "input", placeholder: "Nh\u1EADp m\u1EADt kh\u1EA9u", disabled: loading, autoComplete: "current-password" })] }), error && (_jsxs("div", { role: "alert", className: "flex items-start gap-2 rounded border border-danger-light bg-danger-light px-3 py-2.5 text-body-sm text-danger", children: [_jsx(AlertCircle, { size: 16, className: "mt-0.5 flex-shrink-0" }), _jsx("span", { children: error })] })), _jsx("button", { type: "submit", disabled: loading || !username || !password, className: "btn-primary btn-md w-full", children: loading ? 'Đang đăng nhập...' : 'Đăng nhập' })] }) }), _jsxs("p", { className: "mt-6 text-center text-caption text-text-muted", children: ["\u00A9 ", new Date().getFullYear(), " T\u1ED5ng c\u00F4ng ty \u0110\u01B0\u1EDDng s\u1EAFt Vi\u1EC7t Nam"] })] }) }));
}
