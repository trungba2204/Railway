# Hệ thống Quản lý Nhiệm vụ KHCN (KHCN Management System)

Hệ thống quản lý nhiệm vụ khoa học và công nghệ cho Tổng công ty Đường sắt Việt Nam.

## Công nghệ

**Backend:**
- ASP.NET Core 8
- Entity Framework Core
- MySQL 8
- JWT Authentication
- Clean Architecture

**Frontend:**
- React 18
- TypeScript
- TanStack Query (React Query)
- React Hook Form
- React Router v7
- Tailwind CSS
- Vite

**Database:**
- MySQL 8.0+
- 46 tables
- UTF-8MB4 charset

## Cài đặt

### 1. Chuẩn bị môi trường

**Backend:**
- .NET 8 SDK

**Frontend:**
- Node.js 18+
- npm

**Database:**
- MySQL 8.0+
- Username: `root`
- Password: `1234567890`
- Database: `khcn_system`

### 2. Setup Database

```bash
# Import database schema
mysql -u root -p1234567890 < database/database.sql

# (Optional) Import seed data
mysql -u root -p1234567890 khcn_system < database/seed.sql
```

Tài khoản demo:
- Username: `admin` / Password: `admin123`
- Username: `manager` / Password: `manager123`
- Username: `staff` / Password: `staff123`

### 3. Chạy Backend

```bash
cd backend
dotnet restore
dotnet run --project src/API
```

Server chạy trên: `http://localhost:5000`

API Documentation: `http://localhost:5000/swagger`

### 4. Chạy Frontend

```bash
cd frontend
npm install
npm run dev
```

Client chạy trên: `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Đăng nhập

### Nhiệm vụ KHCN
- `GET /api/nhiem-vu` - Lấy danh sách (params: year, status)
- `GET /api/nhiem-vu/{id}` - Lấy chi tiết
- `POST /api/nhiem-vu` - Tạo mới
- `PUT /api/nhiem-vu/{id}` - Cập nhật
- `POST /api/nhiem-vu/{id}/change-status` - Chuyển trạng thái

### Hội đồng
- `GET /api/hoidong` - Danh sách (params: loaiHoiDongId, nam)
- `GET /api/hoidong/{id}` - Chi tiết
- `POST /api/hoidong` - Tạo mới
- `POST /api/hoidong/{id}/add-member` - Thêm thành viên
- `DELETE /api/hoidong/{id}/remove-member/{memberId}` - Xóa thành viên
- `PUT /api/hoidong/{id}/conclude` - Kết thúc hội đồng

### Phiếu chấm điểm
- `GET /api/phieuchamdiem/hoi-dong/{hoiDongId}` - Danh sách
- `GET /api/phieuchamdiem/{id}` - Chi tiết
- `POST /api/phieuchamdiem` - Tạo mới
- `PUT /api/phieuchamdiem/{id}` - Cập nhật
- `DELETE /api/phieuchamdiem/{id}` - Xóa

### Báo cáo
- `GET /api/baocao/nhiem-vu/{nhiemVuId}` - Danh sách theo nhiệm vụ
- `GET /api/baocao/{id}` - Chi tiết
- `POST /api/baocao` - Tạo mới
- `PUT /api/baocao/{id}` - Cập nhật
- `PUT /api/baocao/{id}/submit` - Gửi duyệt
- `PUT /api/baocao/{id}/approve` - Phê duyệt
- `DELETE /api/baocao/{id}` - Xóa

### Cá nhân
- `GET /api/canhan` - Danh sách (params: hoTen)
- `GET /api/canhan/{id}` - Chi tiết

## Chức năng chính

### 1. Quản lý Nhiệm vụ
- Tạo, cập nhật, xem chi tiết nhiệm vụ KHCN
- Chuyển trạng thái (Đề xuất → Đang thực hiện → Hoàn thành)
- Lọc theo năm và trạng thái
- Xem lịch sử chuyển trạng thái

### 2. Quản lý Hội đồng
- Tạo hội đồng chấm điểm, nghiệm thu
- Quản lý thành viên hội đồng
- Ghi nhận vắng mặt
- Kết thúc hội đồng với kết luận

### 3. Phiếu chấm điểm
- Lập phiếu chấm điểm cho từng thành viên hội đồng
- Ghi nhận điểm số, xếp loại
- Quản lý dạng thức thực hiện, loại tạp chí

### 4. Báo cáo
- Lập báo cáo theo kỳ báo cáo
- Quy trình duyệt: Nhập → Kiểm duyệt → Duyệt
- Lưu trữ báo cáo

### 5. Xác thực
- JWT Token-based authentication
- Role-based access control (ADMIN, MANAGER, STAFF, REVIEWER, USER)
- Session timeout 1 giờ

## Cấu trúc thư mục

```
Railway/khcn-system/
├── backend/
│   ├── src/
│   │   ├── Domain/        # Entity models
│   │   ├── Application/   # DTOs, Services
│   │   ├── Infrastructure/ # DbContext, EF Core
│   │   └── API/           # Controllers, Program.cs
│   └── KHCN.sln
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── types/         # TypeScript types
│   │   ├── context/       # Auth context
│   │   ├── styles/        # CSS
│   │   └── App.tsx
│   └── package.json
├── database/
│   ├── database.sql       # Schema
│   ├── database-erd.md    # Entity diagram
│   └── seed.sql           # Demo data
└── docs/
    └── business-analysis.md
```

## Trạng thái Nhiệm vụ

- `DE_XUAT` - Đề xuất
- `DANG_THUC_HIEN` - Đang thực hiện
- `HOAN_THANH` - Hoàn thành
- `HUY` - Hủy

## Trạng thái Báo cáo

- `NHAP` - Đang nhập
- `DANG_KIEM_DUYET` - Đang kiểm duyệt
- `DUYET` - Đã duyệt

## Quyền truy cập

Mỗi người dùng có một role:

- **ADMIN**: Quản lý toàn bộ hệ thống, tạo hội đồng, phê duyệt báo cáo
- **MANAGER**: Quản lý nhiệm vụ, tạo hội đồng, duyệt báo cáo
- **STAFF**: Tạo và cập nhật nhiệm vụ của mình
- **REVIEWER**: Chấm điểm, đánh giá nhiệm vụ
- **USER**: Xem thông tin cơ bản

## Troubleshooting

### Backend không kết nối MySQL
```bash
# Kiểm tra MySQL server
mysql -u root -p1234567890 -e "SELECT 1"

# Kiểm tra appsettings.json
cat backend/src/API/appsettings.json
```

### Frontend không connect API
```bash
# Kiểm tra backend running
curl http://localhost:5000/swagger

# Kiểm tra CORS policy trong Program.cs
```

### Vite path alias @/ không work
- Đảm bảo vite.config.ts có cấu hình alias
- Restart dev server: `npm run dev`

## Hướng dẫn phát triển

### Thêm Controller mới

1. Tạo controller trong `backend/src/API/Controllers/`
2. Tạo request/response DTOs
3. Cấu hình DI trong `Program.cs` nếu cần
4. Thêm test nếu có

### Thêm Page mới

1. Tạo file trong `frontend/src/pages/`
2. Export component
3. Thêm route trong `App.tsx`
4. Thêm menu item nếu cần

## Liên hệ & Hỗ trợ

**Email**: quannguyen092004@gmail.com

---

**Version**: 1.0.0  
**Last Updated**: 2026-08-12
