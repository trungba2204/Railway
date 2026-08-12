# Setup Guide — Hệ thống Quản lý Nhiệm vụ KHCN

## Tình trạng hiện tại

✅ **Hoàn thành:**
1. `docs/business-analysis.md` — 158 trang PDF đã phân tích, workflow, actor, entity, business rules
2. `database/database.sql` — 46 bảng, 80 FK, test chạy sạch trên MySQL 8
3. `database/database-erd.md` — ERD diagram + Mermaid
4. `database/seed.sql` — Demo data (5 users, 1 nhiệm vụ, 1 hội đồng)
5. **Backend project structure** (Clean Architecture):
   - `backend/KHCN.sln` — Solution file
   - `backend/src/Domain/` — 25+ entity classes (User, NhiemVuKhcn, HoiDong, etc.)
   - `backend/src/Application/` — DTOs, AutoMapper, MediatR handlers (bắt đầu)
   - `backend/src/Infrastructure/` — DbContext, EF Core (cơ bản)
   - `backend/src/API/` — Controllers, Program.cs (tiếp theo)
6. **Frontend project structure** (Vite + React):
   - `frontend/package.json` — Dependencies (React, TanStack Query, React Hook Form, Tailwind)
   - `frontend/vite.config.ts` — Vite config với proxy tới backend:5000
   - `frontend/tsconfig.json` — TypeScript config
   - `frontend/index.html` — Entry HTML
   - `frontend/src/main.tsx` — Entry point
   - `frontend/src/App.tsx` — Root component (demo)
   - `frontend/src/styles/globals.css` — Tailwind setup

## Bước tiếp theo (Song song Backend + Frontend)

### Backend (ASP.NET Core, port 5000)

1. **Hoàn thành DbContext**:
   ```bash
   cd backend
   dotnet add src/Infrastructure/KHCN.Infrastructure.csproj package Microsoft.EntityFrameworkCore.Design
   dotnet add src/Infrastructure/KHCN.Infrastructure.csproj package Microsoft.EntityFrameworkCore.Tools
   ```

2. **Tạo Entity Type Configurations** (Fluent API):
   - `backend/src/Infrastructure/Data/Configurations/` — Một file cho mỗi entity
   - Định nghĩa PK, FK, unique constraints, indexes, cascade delete

3. **Tạo Program.cs**:
   - DbContext registration
   - Authentication (JWT)
   - Authorization (roles)
   - AutoMapper
   - Swagger/OpenAPI
   - CORS (cho frontend:5173)
   - File storage abstraction (IFileStorage)

4. **Tạo API Controllers** (Phân theo domain):
   - `NhiemVuController` — CRUD nhiệm vụ
   - `HoiDongController` — Hội đồng
   - `PhieuChamDiemController` — Phiếu chấm điểm
   - `HopDongController` — Hợp đồng
   - `BaoCaoController` — Báo cáo
   - `AuthController` — Login/refresh token

5. **Tạo Application Services**:
   - MediatR Commands/Queries
   - FluentValidation validators
   - AutoMapper profiles
   - Business logic (workflow state machine)

6. **Tạo Repositories & UoW** (nếu cần, hoặc dùng EF trực tiếp qua MediatR)

### Frontend (React + TypeScript, port 5173)

1. **Setup API Client**:
   - `frontend/src/services/api.ts` — Axios client
   - `frontend/src/services/queries.ts` — TanStack Query hooks
   - `frontend/src/types/api.ts` — API response types (mirror backend DTOs)

2. **Tạo Layout Components**:
   - `Navbar.tsx` — Header với user menu
   - `Sidebar.tsx` — Navigation
   - `MainLayout.tsx` — Wrapper layout

3. **Tạo Page Components** (Route-level):
   - `pages/DashboardPage.tsx` — Dashboard (danh sách nhiệm vụ)
   - `pages/NhiemVu/ListPage.tsx` — Danh sách nhiệm vụ
   - `pages/NhiemVu/DetailPage.tsx` — Chi tiết 1 nhiệm vụ (workflow UI)
   - `pages/NhiemVu/CreatePage.tsx` — Tạo nhiệm vụ (form)
   - `pages/HoiDong/ListPage.tsx` — Hội đồng
   - `pages/HoiDong/DetailPage.tsx` — Chi tiết hội đồng + phiếu chấm điểm
   - `pages/Auth/LoginPage.tsx` — Login form

4. **Tạo Workflow UI Components**:
   - `components/WorkflowButton.tsx` — Button để chuyển trạng thái (POST action)
   - `components/StatusBadge.tsx` — Badge hiển thị trạng thái
   - `components/TimelineWorkflow.tsx` — Timeline hiển thị lịch sử trạng thái

5. **Setup Router**:
   - `src/router.tsx` — Route definitions
   - Protected routes (PrivateRoute wrapper)
   - Redirect chưa login tới `/auth/login`

6. **Setup Auth Context**:
   - `context/AuthContext.tsx` — Quản lý current user, JWT token
   - Refresh token logic
   - Logout

## Câu lệnh build & run

### Backend
```bash
cd backend
dotnet restore
dotnet build
dotnet run --project src/API/KHCN.Api.csproj
# Hoặc từ IDE: F5 (Debug) / Ctrl+F5 (Release)
# API docs: http://localhost:5000/swagger
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Hoặc: npm run build
# App runs: http://localhost:5173
```

### Database
```bash
# Tạo schema
mysql -uroot -p < database/database.sql

# Seed demo data
mysql -uroot -p khcn_system < database/seed.sql

# Hoặc: dotnet ef database update (nếu migration được tạo)
```

## Kiến trúc lõi

**Workflow State Machine** → `nhiem_vu_khcn.trang_thai`:
```
DE_XUAT 
  → DUA_VAO_DANH_MUC 
  → DANG_TUYEN_CHON 
  → DA_TRUNG_TUYEN 
  → DA_KY_HOP_DONG 
  → DANG_THUC_HIEN 
  → CHO_NGHIEM_THU_CO_SO 
  → DA_NGHIEM_THU_CO_SO 
  → CHO_NGHIEM_THU_TCT 
  → DA_NGHIEM_THU_TCT 
  → DA_CONG_NHAN_KET_QUA 
  → DA_THANH_LY_HOP_DONG 
  → HOAN_THANH

Branches: DINH_CHI_TAM_DUNG, KHONG_HOAN_THANH_KHACH_QUAN, KHONG_HOAN_THANH_CHU_QUAN
```

**Authorization** (Role-based):
- ADMIN: toàn quyền
- MANAGER: phê duyệt, ký quyết định
- STAFF: xử lý nghiệp vụ (Ban HTQT&KHCN)
- REVIEWER: thành viên hội đồng (đánh giá, chấm điểm)
- USER: người dùng đơn vị chủ trì (nộp hồ sơ, báo cáo)

**File Storage**:
- `IFileStorage` interface (cho phép swap implementations)
- Default: `LocalFileStorage` → `wwwroot/uploads/`

## Todos để hoàn tất (Tối ưu)

1. **Priority 1 (Xây dựng core)**:
   - [ ] DbContext + Fluent Configurations
   - [ ] Program.cs (DI, Auth, CORS, Swagger)
   - [ ] NhiemVuController (GET all, GET by id, POST, PUT)
   - [ ] AuthController (login, refresh token)
   - [ ] React Router + Layout
   - [ ] Login form + Auth context
   - [ ] NhiemVu list/detail pages

2. **Priority 2 (Workflow)**:
   - [ ] Workflow state transitions (POST /api/nhiem-vu/{id}/change-status)
   - [ ] Workflow history UI (timeline)
   - [ ] HoiDong CRUD + UI
   - [ ] PhieuChamDiem CRUD + UI

3. **Priority 3 (Advanced)**:
   - [ ] File upload/download (VanBanDinhKem, BaoCao)
   - [ ] Audit logging interceptor
   - [ ] Real-time updates (SignalR — optional)
   - [ ] Tests (xUnit, Vitest)
   - [ ] Docker Compose setup
   - [ ] CI/CD pipeline (GitHub Actions)

---

**Lưu ý**: Nếu cần chỉnh sửa Entity, hãy:
1. Sửa entity class ở `Domain/Entities/`
2. Tạo EF Core migration: `dotnet ef migrations add MigrationName -p src/Infrastructure -s src/API`
3. Update database: `dotnet ef database update -p src/Infrastructure -s src/API`
4. Rồi regenerate DTOs + AutoMapper profiles

Sẵn sàng tiếp tục? Chạy `npm install` ở frontend + `dotnet restore` ở backend, rồi bảo tôi!
