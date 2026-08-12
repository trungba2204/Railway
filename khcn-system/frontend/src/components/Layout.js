import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { LayoutDashboard, ClipboardList, Users2, ChevronLeft, ChevronRight, LogOut, Landmark, } from 'lucide-react';
const navGroups = [
    {
        heading: 'Tổng quan',
        items: [{ label: 'Trang chủ', path: '/dashboard', icon: LayoutDashboard }],
    },
    {
        heading: 'Quản lý nhiệm vụ',
        items: [{ label: 'Nhiệm vụ KHCN', path: '/nhiem-vu', icon: ClipboardList }],
    },
    {
        heading: 'Hội đồng khoa học',
        items: [{ label: 'Hội đồng', path: '/hoi-dong', icon: Users2 }],
    },
];
export function Layout({ children }) {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [collapsed, setCollapsed] = useState(false);
    const handleLogout = () => {
        logout();
        navigate('/login');
    };
    return (_jsxs("div", { className: "flex h-screen bg-background", children: [_jsxs("aside", { className: `flex flex-shrink-0 flex-col border-r border-border bg-surface transition-all duration-200 ${collapsed ? 'w-16' : 'w-64'}`, children: [_jsxs("div", { className: "flex h-14 flex-shrink-0 items-center gap-2.5 border-b border-border px-4", children: [_jsx("div", { className: "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded bg-primary text-white", children: _jsx(Landmark, { size: 17, strokeWidth: 2 }) }), !collapsed && (_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "truncate text-body-sm font-semibold text-text-primary", children: "H\u1EC7 th\u1ED1ng KHCN" }), _jsx("p", { className: "truncate text-caption text-text-muted", children: "TCT \u0110\u01B0\u1EDDng s\u1EAFt VN" })] }))] }), _jsx("nav", { className: "flex-1 overflow-y-auto px-3 py-4", children: navGroups.map((group) => (_jsxs("div", { className: "mb-5 last:mb-0", children: [!collapsed && (_jsx("p", { className: "mb-1.5 px-2 text-caption font-semibold uppercase tracking-wide text-text-muted", children: group.heading })), _jsx("div", { className: "space-y-0.5", children: group.items.map((item) => (_jsxs(NavLink, { to: item.path, className: ({ isActive }) => `flex items-center gap-3 rounded px-2.5 py-2 text-body-sm font-medium transition-colors ${isActive
                                            ? 'bg-primary-light text-primary'
                                            : 'text-text-secondary hover:bg-background hover:text-text-primary'} ${collapsed ? 'justify-center' : ''}`, title: collapsed ? item.label : undefined, children: [_jsx(item.icon, { size: 17, strokeWidth: 2, className: "flex-shrink-0" }), !collapsed && _jsx("span", { className: "truncate", children: item.label })] }, item.path))) })] }, group.heading))) }), _jsxs("div", { className: "flex-shrink-0 border-t border-border p-3", children: [_jsxs("button", { onClick: () => setCollapsed(!collapsed), className: "mb-1 flex w-full items-center justify-center gap-2 rounded px-2.5 py-2 text-body-sm text-text-secondary transition-colors hover:bg-background hover:text-text-primary", children: [collapsed ? _jsx(ChevronRight, { size: 16 }) : _jsx(ChevronLeft, { size: 16 }), !collapsed && 'Thu gọn'] }), _jsxs("button", { onClick: handleLogout, className: `flex w-full items-center gap-3 rounded px-2.5 py-2 text-body-sm font-medium text-text-secondary transition-colors hover:bg-danger-light hover:text-danger ${collapsed ? 'justify-center' : ''}`, children: [_jsx(LogOut, { size: 17, strokeWidth: 2 }), !collapsed && 'Đăng xuất'] })] })] }), _jsxs("div", { className: "flex min-w-0 flex-1 flex-col", children: [_jsxs("header", { className: "flex h-14 flex-shrink-0 items-center justify-between border-b border-border bg-surface px-6", children: [_jsx("p", { className: "text-body-sm font-medium text-text-secondary", children: "H\u1EC7 th\u1ED1ng Qu\u1EA3n l\u00FD Nhi\u1EC7m v\u1EE5 Khoa h\u1ECDc & C\u00F4ng ngh\u1EC7" }), _jsx("div", { className: "flex items-center gap-3", children: _jsx("div", { className: "flex h-8 w-8 items-center justify-center rounded-full bg-primary-light text-body-sm font-semibold text-primary", children: "A" }) })] }), _jsx("main", { className: "flex-1 overflow-y-auto", children: children })] })] }));
}
