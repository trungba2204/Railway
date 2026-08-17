import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import LoginPage from '@/pages/LoginPage'
import { Dashboard } from '@/pages/Dashboard'
import { NhiemVuListPage } from '@/pages/NhiemVu/ListPage'
import { NhiemVuDetailPage } from '@/pages/NhiemVu/DetailPage'
import { NhiemVuCreatePage } from '@/pages/NhiemVu/CreatePage'
import { HoiDongListPage } from '@/pages/HoiDong/ListPage'
import { HoiDongDetailPage } from '@/pages/HoiDong/DetailPage'
import { HoiDongCreatePage } from '@/pages/HoiDong/CreatePage'
import { ChamDiemPage } from '@/pages/HoiDong/ChamDiemPage'
import { BaoCaoListPage } from '@/pages/BaoCao/ListPage'
import { BaoCaoDetailPage } from '@/pages/BaoCao/DetailPage'
import { BaoCaoCreatePage } from '@/pages/BaoCao/CreatePage'
import { AdminNewsListPage } from '@/pages/Admin/News/ListPage'
import { AdminNewsDetailPage } from '@/pages/Admin/News/DetailPage'
import { AdminNewsCreatePage } from '@/pages/Admin/News/CreatePage'
import { AdminDocumentsListPage } from '@/pages/Admin/Documents/ListPage'
import { AdminDocumentsDetailPage } from '@/pages/Admin/Documents/DetailPage'
import { AdminDocumentsCreatePage } from '@/pages/Admin/Documents/CreatePage'
import { AdminCalendarPage } from '@/pages/Admin/Calendar/CalendarPage'
import { AdminPolicyQuestionsListPage } from '@/pages/Admin/PolicyQuestions/ListPage'
import { AdminPolicyQuestionsDetailPage } from '@/pages/Admin/PolicyQuestions/DetailPage'
import { AdminUsersPage } from '@/pages/Admin/UsersPage'
import { AdminLayout } from '@/pages/Admin/AdminLayout'
import { DepartmentsPage } from '@/pages/Admin/DepartmentsPage'
import { PartyCellsPage } from '@/pages/Admin/PartyCellsPage'
import { SearchResultsPage } from '@/pages/Search/ResultsPage'
import { AdminMediaGalleryPage } from '@/pages/Admin/Media/GalleryPage'
import { HomePage } from '@/pages/Public/HomePage'
import { PublicNewsListPage } from '@/pages/Public/NewsListPage'
import { PublicNewsDetailPage } from '@/pages/Public/NewsDetailPage'
import { AboutPage } from '@/pages/Public/AboutPage'
import { TasksPage } from '@/pages/Public/TasksPage'
import { TasksDetailPage } from '@/pages/Public/TasksDetailPage'
import { PublicDocumentsListPage } from '@/pages/Public/DocumentsListPage'
import { PublicDocumentsDetailPage } from '@/pages/Public/DocumentsDetailPage'
import { PublicCalendarPage } from '@/pages/Public/CalendarPage'
import { PublicPolicyQuestionsListPage } from '@/pages/Public/PolicyQuestionsListPage'
import { PublicPolicyQuestionsDetailPage } from '@/pages/Public/PolicyQuestionsDetailPage'
import { AnnouncementsPage } from '@/pages/Public/AnnouncementsPage'
import { ContactPage } from '@/pages/Public/ContactPage'
import { MediaGalleryPage } from '@/pages/Public/MediaGalleryPage'

import { Layout } from '@/components/Layout'
import { PublicLayout } from '@/components/PublicLayout'

const queryClient = new QueryClient()

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useAuth()
  return isLoggedIn ? <Layout>{children}</Layout> : <Navigate to="/login" />
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/nhiem-vu"
        element={
          <PrivateRoute>
            <NhiemVuListPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/nhiem-vu/create"
        element={
          <PrivateRoute>
            <NhiemVuCreatePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/nhiem-vu/:id"
        element={
          <PrivateRoute>
            <NhiemVuDetailPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/hoi-dong"
        element={
          <PrivateRoute>
            <HoiDongListPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/hoi-dong/create"
        element={
          <PrivateRoute>
            <HoiDongCreatePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/hoi-dong/:id"
        element={
          <PrivateRoute>
            <HoiDongDetailPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/hoi-dong/:id/cham-diem"
        element={
          <PrivateRoute>
            <ChamDiemPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/nhiem-vu/:nhiemVuId/bao-cao"
        element={
          <PrivateRoute>
            <BaoCaoListPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/nhiem-vu/:nhiemVuId/bao-cao/create"
        element={
          <PrivateRoute>
            <BaoCaoCreatePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/bao-cao/:id"
        element={
          <PrivateRoute>
            <BaoCaoDetailPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/quan-tri"
        element={
          <PrivateRoute>
            <AdminLayout />
          </PrivateRoute>
        }
      >
        <Route path="tin-tuc" element={<AdminNewsListPage />} />
        <Route path="tin-tuc/tao-moi" element={<AdminNewsCreatePage />} />
        <Route path="tin-tuc/:id" element={<AdminNewsDetailPage />} />
        <Route path="van-ban" element={<AdminDocumentsListPage />} />
        <Route path="van-ban/tao-moi" element={<AdminDocumentsCreatePage />} />
        <Route path="van-ban/:id" element={<AdminDocumentsDetailPage />} />
        <Route path="lich-cong-tac" element={<AdminCalendarPage />} />
        <Route path="hoi-dap-chinh-sach" element={<AdminPolicyQuestionsListPage />} />
        <Route path="hoi-dap-chinh-sach/:id" element={<AdminPolicyQuestionsDetailPage />} />
        <Route path="nguoi-dung" element={<AdminUsersPage />} />
        <Route path="phong-ban" element={<DepartmentsPage />} />
        <Route path="chi-bo" element={<PartyCellsPage />} />
        <Route path="thu-vien" element={<AdminMediaGalleryPage />} />
        <Route index element={<Navigate to="tin-tuc" replace />} />
      </Route>
      <Route
        path="/tim-kiem"
        element={
          <PrivateRoute>
            <SearchResultsPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/"
        element={
          <PublicRoute>
            <HomePage />
          </PublicRoute>
        }
      />
      <Route
        path="/tin-tuc"
        element={
          <PublicRoute>
            <PublicNewsListPage />
          </PublicRoute>
        }
      />
      <Route
        path="/tin-tuc/:id"
        element={
          <PublicRoute>
            <PublicNewsDetailPage />
          </PublicRoute>
        }
      />
      <Route
        path="/van-ban"
        element={
          <PublicRoute>
            <PublicDocumentsListPage />
          </PublicRoute>
        }
      />
      <Route
        path="/van-ban/:id"
        element={
          <PublicRoute>
            <PublicDocumentsDetailPage />
          </PublicRoute>
        }
      />
      <Route
        path="/lich-cong-tac"
        element={
          <PublicRoute>
            <PublicCalendarPage />
          </PublicRoute>
        }
      />
      <Route
        path="/hoi-dap-chinh-sach"
        element={
          <PublicRoute>
            <PublicPolicyQuestionsListPage />
          </PublicRoute>
        }
      />
      <Route
        path="/hoi-dap-chinh-sach/:id"
        element={
          <PublicRoute>
            <PublicPolicyQuestionsDetailPage />
          </PublicRoute>
        }
      />
      <Route
        path="/gioi-thieu"
        element={
          <PublicRoute>
            <AboutPage />
          </PublicRoute>
        }
      />
      <Route
        path="/khoa-hoc-cong-nghe"
        element={
          <PublicRoute>
            <TasksPage />
          </PublicRoute>
        }
      />
      <Route
        path="/khoa-hoc-cong-nghe/:id"
        element={
          <PublicRoute>
            <TasksDetailPage />
          </PublicRoute>
        }
      />
      <Route
        path="/thong-bao"
        element={
          <PublicRoute>
            <AnnouncementsPage />
          </PublicRoute>
        }
      />
      <Route
        path="/lien-he"
        element={
          <PublicRoute>
            <ContactPage />
          </PublicRoute>
        }
      />
      <Route
        path="/thu-vien"
        element={
          <PublicRoute>
            <MediaGalleryPage />
          </PublicRoute>
        }
      />
    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
