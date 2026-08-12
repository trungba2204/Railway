import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import LoginPage from '@/pages/LoginPage';
import { Dashboard } from '@/pages/Dashboard';
import { NhiemVuListPage } from '@/pages/NhiemVu/ListPage';
import { NhiemVuDetailPage } from '@/pages/NhiemVu/DetailPage';
import { NhiemVuCreatePage } from '@/pages/NhiemVu/CreatePage';
import { HoiDongListPage } from '@/pages/HoiDong/ListPage';
import { HoiDongDetailPage } from '@/pages/HoiDong/DetailPage';
import { HoiDongCreatePage } from '@/pages/HoiDong/CreatePage';
import { ChamDiemPage } from '@/pages/HoiDong/ChamDiemPage';
import { BaoCaoListPage } from '@/pages/BaoCao/ListPage';
import { BaoCaoDetailPage } from '@/pages/BaoCao/DetailPage';
import { BaoCaoCreatePage } from '@/pages/BaoCao/CreatePage';
import { Layout } from '@/components/Layout';
const queryClient = new QueryClient();
function PrivateRoute({ children }) {
    const { isLoggedIn } = useAuth();
    return isLoggedIn ? _jsx(Layout, { children: children }) : _jsx(Navigate, { to: "/login" });
}
function AppRoutes() {
    return (_jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(LoginPage, {}) }), _jsx(Route, { path: "/dashboard", element: _jsx(PrivateRoute, { children: _jsx(Dashboard, {}) }) }), _jsx(Route, { path: "/nhiem-vu", element: _jsx(PrivateRoute, { children: _jsx(NhiemVuListPage, {}) }) }), _jsx(Route, { path: "/nhiem-vu/create", element: _jsx(PrivateRoute, { children: _jsx(NhiemVuCreatePage, {}) }) }), _jsx(Route, { path: "/nhiem-vu/:id", element: _jsx(PrivateRoute, { children: _jsx(NhiemVuDetailPage, {}) }) }), _jsx(Route, { path: "/hoi-dong", element: _jsx(PrivateRoute, { children: _jsx(HoiDongListPage, {}) }) }), _jsx(Route, { path: "/hoi-dong/create", element: _jsx(PrivateRoute, { children: _jsx(HoiDongCreatePage, {}) }) }), _jsx(Route, { path: "/hoi-dong/:id", element: _jsx(PrivateRoute, { children: _jsx(HoiDongDetailPage, {}) }) }), _jsx(Route, { path: "/hoi-dong/:id/cham-diem", element: _jsx(PrivateRoute, { children: _jsx(ChamDiemPage, {}) }) }), _jsx(Route, { path: "/nhiem-vu/:nhiemVuId/bao-cao", element: _jsx(PrivateRoute, { children: _jsx(BaoCaoListPage, {}) }) }), _jsx(Route, { path: "/nhiem-vu/:nhiemVuId/bao-cao/create", element: _jsx(PrivateRoute, { children: _jsx(BaoCaoCreatePage, {}) }) }), _jsx(Route, { path: "/bao-cao/:id", element: _jsx(PrivateRoute, { children: _jsx(BaoCaoDetailPage, {}) }) }), _jsx(Route, { path: "/", element: _jsx(Navigate, { to: "/dashboard" }) })] }));
}
export default function App() {
    return (_jsx(QueryClientProvider, { client: queryClient, children: _jsx(BrowserRouter, { children: _jsx(AuthProvider, { children: _jsx(AppRoutes, {}) }) }) }));
}
