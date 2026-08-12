# PROMPT CHO CLAUDE — XÂY DỰNG HỆ THỐNG QUẢN LÝ NHIỆM VỤ KHOA HỌC & CÔNG NGHỆ

## 1. VAI TRÒ

Bạn là một **Senior Solution Architect + Senior Fullstack Developer + Business Analyst**.

Tôi cung cấp cho bạn một file PDF:

**`QuyDinh_QuanLy_NhiemVuKHCN_TongCongTyDSVN(2).pdf`**

Đây là tài liệu nghiệp vụ chính thức mô tả quy trình quản lý nhiệm vụ khoa học và công nghệ.

Bạn phải:

1. Đọc và phân tích **TOÀN BỘ file PDF**, từ trang đầu đến trang cuối.
2. Nếu PDF là scanned PDF thì phải sử dụng OCR hoặc khả năng đọc hình ảnh để đọc nội dung.
3. Không được chỉ đọc một vài trang đầu rồi bắt đầu code.
4. Phải phân tích tất cả:

   * Chương
   * Điều
   * Khoản
   * Điểm
   * Quy trình
   * Điều kiện
   * Vai trò
   * Hội đồng
   * Hồ sơ
   * Văn bản
   * Biểu mẫu
   * Phụ lục
   * Các mối quan hệ giữa các đối tượng
5. Sau khi hiểu nghiệp vụ mới bắt đầu thiết kế database và source code.
6. Không được tự ý đơn giản hóa nghiệp vụ chỉ để code dễ hơn.
7. Không được tự ý thay đổi nghiệp vụ trong tài liệu.
8. Nếu một nghiệp vụ chưa rõ trong tài liệu thì phải đánh dấu `TODO/NEED_CONFIRMATION`, không được tự bịa.

---

# 2. MỤC TIÊU

Hãy xây dựng một hệ thống web quản lý:

**NHIỆM VỤ KHOA HỌC VÀ CÔNG NGHỆ**

dựa hoàn toàn trên nghiệp vụ trong file PDF.

Hệ thống gồm:

### Frontend

* ReactJS
* TypeScript
* Vite
* React Router
* Axios
* Ant Design hoặc MUI
* React Hook Form
* Zod
* TanStack Query
* Component architecture rõ ràng
* Responsive
* Tiếng Việt

### Backend

* ASP.NET Core Web API
* .NET 8 LTS
* C#
* Entity Framework Core
* MySQL 8
* Pomelo.EntityFrameworkCore.MySql
* JWT Authentication
* Role/Permission Authorization
* FluentValidation
* Swagger/OpenAPI
* Serilog
* Global Exception Handling
* Dependency Injection
* Async/Await
* RESTful API

### Database

* MySQL 8
* Database phải được thiết kế quan hệ đầy đủ.
* Có Primary Key.
* Có Foreign Key.
* Có Unique Constraint.
* Có Index.
* Có các constraint phù hợp.
* Không dùng database kiểu mọi thứ nhét vào một bảng.
* Không tạo các bảng độc lập không có quan hệ nếu nghiệp vụ yêu cầu quan hệ.
* Phải thể hiện rõ cardinality:

  * 1-1
  * 1-N
  * N-N

---

# 3. QUY TẮC QUAN TRỌNG NHẤT: PHẢI ĐỌC NGHIỆP VỤ TRƯỚC

Trước khi viết code, hãy thực hiện theo thứ tự:

## STEP 1 — Phân tích tài liệu

Đọc toàn bộ PDF.

Tạo danh sách:

```text
1. Các đối tượng nghiệp vụ
2. Các vai trò
3. Các loại nhiệm vụ KHCN
4. Các quy trình
5. Các trạng thái
6. Các loại hồ sơ
7. Các loại văn bản
8. Các hội đồng
9. Các bước đánh giá
10. Các bước nghiệm thu
11. Các biểu mẫu
12. Các phụ lục
13. Các mối quan hệ
14. Các điều kiện chuyển trạng thái
```

## STEP 2 — Xây dựng Business Domain

Từ tài liệu hãy xác định các entity thực sự cần thiết.

Ví dụ có thể bao gồm:

```text
NhiemVuKHCN
DeXuatNhiemVu
HoSo
TuyenChon
GiaoTrucTiep
HoiDong
ThanhVienHoiDong
DanhGia
HopDong
BaoCao
NghiemThu
KetQuaNghienCuu
VanBan
TaiLieuDinhKem
KinhPhi
...
```

**LƯU Ý:**

Đây chỉ là ví dụ.

Bạn phải đọc PDF và tự xác định entity chính xác.

Không được coi danh sách trên là schema cuối cùng.

---

# 4. PHÂN TÍCH LIFECYCLE

Đây là phần cực kỳ quan trọng.

Không được thiết kế `NhiemVuKHCN.Status` chỉ với:

```text
DeXuat
DaDuyet
```

Hãy đọc toàn bộ tài liệu và xây dựng lifecycle thực tế.

Ví dụ:

```text
Đề xuất
   ↓
Xác định nhiệm vụ
   ↓
Tuyển chọn / Giao trực tiếp
   ↓
Đánh giá hồ sơ
   ↓
Phê duyệt
   ↓
Ký hợp đồng
   ↓
Thực hiện
   ↓
Báo cáo
   ↓
Điều chỉnh / Gia hạn nếu có
   ↓
Nghiệm thu
   ↓
Hoàn thiện
   ↓
Kết thúc
```

Đây chỉ là ví dụ.

**Phải lấy lifecycle thực tế từ PDF.**

Nếu tài liệu có các trạng thái khác thì phải phản ánh đầy đủ.

Phải implement:

```text
Status
State Transition
Transition Rule
Validation
Permission
History
```

Không được cho phép frontend tự ý thay đổi trạng thái.

Backend phải kiểm tra transition.

---

# 5. THIẾT KẾ DATABASE

## 5.1. Quy tắc chung

Database phải phản ánh đúng domain.

Không tạo database kiểu:

```text
NhiemVu
  Id
  Name
  Status
  DataJson
```

rồi nhét toàn bộ nghiệp vụ vào JSON.

Không được làm như vậy.

Phải normalize database.

---

# 6. ĐẶC BIỆT: QUẢN LÝ VĂN BẢN

Tất cả các nghiệp vụ liên quan đến:

* Quyết định
* Công văn
* Thông báo
* Biên bản
* Tờ trình
* Văn bản phê duyệt
* Văn bản thành lập hội đồng
* Văn bản nghiệm thu
* Các văn bản khác

phải có thể liên kết với hệ thống.

## Thông tin nghiệp vụ của một Văn bản

Các trường nghiệp vụ chính của bảng `VanBan` chỉ bao gồm:

```text
Nam
SoHieuVanBan
TrichYeuVanBan
NguoiKy
NgayBanHanh
VanBanDinhKem
```

Trong đó:

```text
Nam
```

là năm của văn bản.

```text
SoHieuVanBan
```

là số hiệu.

```text
TrichYeuVanBan
```

là trích yếu.

```text
NguoiKy
```

là người ký.

```text
NgayBanHanh
```

là ngày ban hành.

```text
VanBanDinhKem
```

là tài liệu/file đính kèm.

### Tuy nhiên

Được phép có các technical fields bắt buộc cho database như:

```text
Id
CreatedAt
CreatedBy
UpdatedAt
UpdatedBy
IsDeleted
```

Các technical fields này không được coi là nghiệp vụ.

---

# 7. VĂN BẢN ĐÍNH KÈM

Không giả định rằng một văn bản chỉ có một file.

Thiết kế để hỗ trợ:

```text
VanBan
   1
   |
   N
VanBanDinhKem
```

Ví dụ:

```text
VanBan
- Id
- Nam
- SoHieuVanBan
- TrichYeuVanBan
- NguoiKy
- NgayBanHanh
...

VanBanDinhKem
- Id
- VanBanId
- FileName
- FilePath / ObjectKey
- ContentType
- FileSize
...
```

Nếu nghiệp vụ trong PDF yêu cầu cách khác thì ưu tiên nghiệp vụ trong PDF.

---

# 8. TẠO QUAN HỆ GIỮA CÁC BẢNG

Đây là yêu cầu bắt buộc.

Không chỉ tạo danh sách bảng.

Phải xây dựng relationship đầy đủ.

Ví dụ:

```text
NhiemVuKHCN
    |
    | 1-N
    ↓
VanBan
```

hoặc:

```text
NhiemVuKHCN
    |
    | 1-N
    ↓
HoSo
```

hoặc:

```text
HoiDong
    |
    | 1-N
    ↓
HoiDongThanhVien
    |
    | N-1
    ↓
Nguoi
```

Nếu là N-N:

```text
NhiemVuKHCN
       N
       |
       |
       N
VanBan
```

thì phải tạo bảng trung gian.

Ví dụ:

```text
NhiemVuVanBan
```

Không được lưu:

```text
VanBanIds = "1,2,3,4"
```

trong một field.

---

# 9. DATABASE SCRIPT PHẢI LÀ FILE RIÊNG

Tạo riêng một file:

```text
database.sql
```

File này phải có thể chạy từ đầu đến cuối.

Yêu cầu:

```sql
CREATE DATABASE ...
USE ...
CREATE TABLE ...
ALTER TABLE ...
CREATE INDEX ...
CREATE FOREIGN KEY ...
INSERT seed data nếu cần
```

Script phải:

* Chạy theo đúng thứ tự dependency.
* Không lỗi Foreign Key.
* Không tham chiếu bảng chưa tồn tại.
* Không duplicate constraint.
* Không tạo duplicate index.
* Có charset:

```text
utf8mb4
```

* Có engine:

```text
InnoDB
```

---

# 10. DATABASE PHẢI CÓ SƠ ĐỒ QUAN HỆ

Ngoài `database.sql`, hãy tạo:

```text
database-erd.md
```

Trong đó mô tả:

```text
Entity
Primary Key
Foreign Key
Relationship
Cardinality
Purpose
```

Ví dụ:

```text
NhiemVuKHCN
    |
    | 1:N
    |
    +---- HoSo
    |
    +---- VanBan
    |
    +---- HopDong
    |
    +---- NghiemThu
```

Có thể dùng Mermaid:

```mermaid
erDiagram
    NHIEM_VU_KHCN ||--o{ VAN_BAN : "co"
    NHIEM_VU_KHCN ||--o{ HO_SO : "co"
    NHIEM_VU_KHCN ||--o{ HOP_DONG : "co"
```

---

# 11. CẤU TRÚC BACKEND

Sử dụng Clean Architecture hoặc Modular Architecture.

Đề xuất:

```text
backend/
│
├── src/
│   ├── KHCN.Api/
│   │   ├── Controllers/
│   │   ├── Middleware/
│   │   ├── Filters/
│   │   ├── Extensions/
│   │   ├── Program.cs
│   │   └── appsettings.json
│   │
│   ├── KHCN.Application/
│   │   ├── Common/
│   │   ├── DTOs/
│   │   ├── Interfaces/
│   │   ├── Services/
│   │   ├── Validators/
│   │   ├── Commands/
│   │   └── Queries/
│   │
│   ├── KHCN.Domain/
│   │   ├── Entities/
│   │   ├── Enums/
│   │   ├── ValueObjects/
│   │   ├── Events/
│   │   └── Exceptions/
│   │
│   └── KHCN.Infrastructure/
│       ├── Persistence/
│       │   ├── DbContext/
│       │   ├── Configurations/
│       │   ├── Repositories/
│       │   └── Migrations/
│       ├── Authentication/
│       ├── Storage/
│       └── Services/
│
└── tests/
    ├── KHCN.UnitTests/
    └── KHCN.IntegrationTests/
```

Nếu sau khi phân tích nghiệp vụ thấy Modular Monolith phù hợp hơn thì có thể tổ chức:

```text
Modules/
├── NhiemVu
├── HoSo
├── TuyenChon
├── HoiDong
├── HopDong
├── ThucHien
├── NghiemThu
├── VanBan
└── Administration
```

Nhưng phải giải thích lựa chọn architecture.

---

# 12. BACKEND API

Tạo API theo nghiệp vụ.

Ví dụ:

```text
/api/auth
/api/nhiem-vu
/api/de-xuat
/api/ho-so
/api/tuyen-chon
/api/hoi-dong
/api/hop-dong
/api/bao-cao
/api/nghiem-thu
/api/van-ban
/api/tai-lieu
```

Không giới hạn vào danh sách trên.

Hãy tạo endpoint dựa trên nghiệp vụ thực tế.

Mỗi API cần:

```text
GET
GET /{id}
POST
PUT
DELETE
```

khi phù hợp.

Đối với nghiệp vụ workflow phải có endpoint riêng:

```text
POST /{id}/submit
POST /{id}/approve
POST /{id}/reject
POST /{id}/request-revision
POST /{id}/resubmit
...
```

Không cho frontend update trực tiếp Status.

---

# 13. FRONTEND

Cấu trúc:

```text
frontend/
│
├── src/
│   ├── app/
│   │   ├── routes/
│   │   ├── layouts/
│   │   ├── guards/
│   │   └── providers/
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── forms/
│   │   ├── tables/
│   │   ├── dialogs/
│   │   └── file-upload/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── nhiem-vu/
│   │   ├── de-xuat/
│   │   ├── ho-so/
│   │   ├── tuyen-chon/
│   │   ├── hoi-dong/
│   │   ├── hop-dong/
│   │   ├── bao-cao/
│   │   ├── nghiem-thu/
│   │   ├── van-ban/
│   │   └── admin/
│   │
│   ├── services/
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   ├── constants/
│   └── styles/
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .env.example
```

---

# 14. UI

Thiết kế UI theo phong cách:

```text
Enterprise / Government Management System
```

Không thiết kế giống mạng xã hội.

Giao diện gồm:

```text
Sidebar
Topbar
Breadcrumb
Page Header
Search
Filter
Table
Pagination
Detail
Form
Modal
Drawer
Timeline
Status
Workflow
File attachment
```

Các màn hình cần được xây dựng dựa trên nghiệp vụ PDF.

Ví dụ:

```text
Dashboard
Danh sách nhiệm vụ KHCN
Chi tiết nhiệm vụ
Đề xuất nhiệm vụ
Hồ sơ
Tuyển chọn
Hội đồng
Đánh giá
Hợp đồng
Theo dõi thực hiện
Báo cáo
Nghiệm thu
Văn bản
Tài liệu đính kèm
Quản trị
```

Không giới hạn vào danh sách này.

---

# 15. FORM VĂN BẢN

Form quản lý văn bản phải có:

```text
Năm
Số hiệu văn bản
Trích yếu văn bản
Người ký
Ngày ban hành
Văn bản đính kèm
```

Ví dụ:

```text
┌───────────────────────────────────────┐
│ Thông tin văn bản                     │
├───────────────────────────────────────┤
│ Năm              [ 2026 ]             │
│ Số hiệu          [ 123/QĐ-ĐS ]        │
│ Trích yếu        [................]    │
│ Người ký         [................]    │
│ Ngày ban hành    [ dd/mm/yyyy ]       │
│                                       │
│ Văn bản đính kèm                      │
│ [ Upload file ]                       │
│                                       │
└───────────────────────────────────────┘
```

---

# 16. FILE MANAGEMENT

Cho phép:

```text
Upload
Download
Preview
Delete
Replace
```

đối với tài liệu đính kèm.

Thiết kế abstraction:

```text
IFileStorage
```

để sau này có thể sử dụng:

```text
Local Storage
MinIO
S3
Azure Blob
```

Không hard-code storage implementation vào business layer.

---

# 17. AUTHENTICATION

Implement:

```text
Login
Logout
JWT
Refresh Token
Role
Permission
```

Các role có thể được xác định từ nghiệp vụ/tài liệu.

Nếu tài liệu không quy định role hệ thống cụ thể, thiết kế tối thiểu:

```text
ADMIN
MANAGER
STAFF
REVIEWER
USER
```

nhưng phải ghi rõ đây là phần hệ thống bổ sung, không phải nghiệp vụ được xác định trực tiếp từ PDF.

---

# 18. AUDIT LOG

Các thao tác quan trọng phải có audit:

```text
Who
What
When
Old Value
New Value
IP
```

Đặc biệt:

```text
Create
Update
Delete
Submit
Approve
Reject
RequestRevision
Resubmit
Assign
Evaluate
Accept
```

---

# 19. WORKFLOW

Không được hard-code toàn bộ workflow trong React.

Backend phải là nơi quyết định:

```text
CurrentState
AllowedTransitions
UserPermission
Validation
NextState
```

Ví dụ:

```text
SUBMITTED
   ↓
UNDER_REVIEW
   ↓
APPROVED
```

Nếu user không có quyền thì API phải trả:

```text
403 Forbidden
```

Nếu transition không hợp lệ:

```text
400 Bad Request
```

---

# 20. VALIDATION

Validation phải tồn tại ở cả:

### Frontend

```text
Zod
React Hook Form
```

### Backend

```text
FluentValidation
Domain validation
```

Không được chỉ validate ở frontend.

---

# 21. EF CORE

Tất cả entity phải có:

```text
Entity Configuration
```

Ví dụ:

```text
IEntityTypeConfiguration<T>
```

Không nhét toàn bộ mapping vào `DbContext`.

Phải cấu hình:

```text
Primary Key
Foreign Key
Index
Unique
Length
Nullable
Relationship
DeleteBehavior
```

Đặc biệt tránh cascade delete nguy hiểm đối với dữ liệu nghiệp vụ.

Ưu tiên:

```text
Restrict
NoAction
Soft Delete
```

khi phù hợp.

---

# 22. MIGRATION

Backend phải có EF Core migrations.

Ví dụ:

```text
Migrations/
    001_InitialCreate.cs
    002_Add...
```

Nhưng:

**DATABASE.SQL vẫn phải tồn tại độc lập.**

Không được bắt người dùng phải chạy .NET migration mới tạo được database.

---

# 23. SEED DATA

Tạo seed data tối thiểu:

```text
Admin
Manager
User
```

và dữ liệu mẫu cần thiết để test:

```text
NhiemVuKHCN
VanBan
HoiDong
...
```

Nhưng phải đánh dấu rõ:

```text
DEMO DATA
```

---

# 24. API DOCUMENTATION

Swagger phải đầy đủ:

```text
Authentication
Request
Response
Validation
HTTP Status
Example
```

---

# 25. ERROR RESPONSE

Tất cả API phải thống nhất response.

Ví dụ:

```json
{
  "success": false,
  "message": "Không thể chuyển trạng thái nhiệm vụ.",
  "code": "INVALID_STATE_TRANSITION",
  "errors": []
}
```

---

# 26. LOGGING

Sử dụng Serilog.

Không log:

```text
Password
JWT
Refresh Token
Sensitive information
```

---

# 27. README

Tạo:

```text
README.md
```

Phải hướng dẫn:

```text
1. Requirements
2. Database setup
3. Backend setup
4. Frontend setup
5. Environment variables
6. Migration
7. Seed
8. Run backend
9. Run frontend
10. Swagger
11. Test account
```

Ví dụ:

```bash
cd backend
dotnet restore
dotnet build
dotnet run
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

---

# 28. DOCKER

Nếu cần, tạo:

```text
docker-compose.yml
```

bao gồm:

```text
MySQL
Backend
Frontend
```

Nhưng source code vẫn phải chạy được **không cần Docker**.

---

# 29. TEST

Phải tạo:

### Unit Test

Test:

```text
Business rules
State transition
Validation
Services
```

### Integration Test

Test:

```text
API
Database
Authentication
Authorization
```

### Frontend

Test các component/service quan trọng.

---

# 30. YÊU CẦU ĐẶC BIỆT VỀ NGHIỆP VỤ

Không được biến hệ thống thành CRUD đơn thuần.

Ví dụ không chỉ:

```text
POST /nhiem-vu
PUT /nhiem-vu
DELETE /nhiem-vu
```

mà phải phản ánh workflow thực tế:

```text
Create
Submit
Review
Evaluate
Approve
Reject
Request Revision
Resubmit
Assign
Execute
Report
Accept
Close
```

Chỉ tạo những action thực sự có căn cứ từ PDF.

---

# 31. PHÂN TÍCH BIỂU MẪU

PDF có rất nhiều biểu mẫu/phụ lục.

Bạn phải đọc chúng và xác định:

```text
Biểu mẫu thuộc entity nào?
Dữ liệu nào cần lưu?
Biểu mẫu nào chỉ là report?
Biểu mẫu nào cần nhập liệu?
Biểu mẫu nào có thể generate PDF?
```

Không được bỏ qua phần phụ lục.

---

# 32. KHÔNG ĐƯỢC LÀM GIẢ

Không được tạo:

```text
TODO implement later
mock API
fake repository
fake database
fake service
hard-coded JSON
```

trừ khi tôi yêu cầu.

Source phải là source có khả năng chạy.

---

# 33. OUTPUT BẮT BUỘC

Sau khi phân tích PDF, hãy tạo project với cấu trúc:

```text
khcn-system/
│
├── frontend/
│
├── backend/
│
├── database/
│   ├── database.sql
│   ├── database-erd.md
│   └── seed.sql
│
├── docs/
│   ├── business-analysis.md
│   ├── architecture.md
│   ├── workflow.md
│   ├── api-specification.md
│   └── entity-relationship.md
│
├── docker-compose.yml
└── README.md
```

---

# 34. BUSINESS-ANALYSIS.MD

File này phải giải thích:

```text
Business Goal
Actors
Entities
Processes
Workflow
Rules
Statuses
Documents
Relationships
Exceptions
```

Phải chỉ rõ:

```text
Thông tin lấy trực tiếp từ PDF
```

và:

```text
Thông tin được suy luận/đề xuất thêm cho hệ thống
```

Không được trộn hai loại này.

---

# 35. ENTITY-RELATIONSHIP.MD

Phải có bảng:

| Entity | Purpose | PK | Important FK |
| ------ | ------- | -- | ------------ |

Sau đó có Mermaid ERD.

Ví dụ:

```mermaid
erDiagram

    NHIEM_VU_KHCN ||--o{ VAN_BAN : has
    NHIEM_VU_KHCN ||--o{ HO_SO : has
    NHIEM_VU_KHCN ||--o{ HOP_DONG : has
    HOI_DONG ||--o{ HOI_DONG_THANH_VIEN : has
```

Nhưng phải thay bằng relationship thực tế sau khi đọc PDF.

---

# 36. DATABASE.SQL

Đây là file đặc biệt quan trọng.

Hãy đảm bảo:

```text
database.sql
```

có thể copy toàn bộ và chạy trực tiếp trên MySQL.

Thứ tự:

```text
CREATE DATABASE
USE DATABASE

CREATE master tables

CREATE dependent tables

CREATE junction tables

CREATE indexes

CREATE foreign keys

CREATE seed data
```

Nếu sử dụng migration thì migration phải tạo ra schema tương đương.

---

# 37. DOCUMENT/VANBAN MODEL

Đối với bảng văn bản, business fields phải giữ đúng:

```text
Nam
SoHieuVanBan
TrichYeuVanBan
NguoiKy
NgayBanHanh
VanBanDinhKem
```

Không tự ý thêm các business fields kiểu:

```text
LoaiVanBan
CoQuanBanHanh
NoiNhan
NoiLuu
TrangThai
...
```

nếu PDF không yêu cầu.

Nếu hệ thống cần technical metadata thì được phép thêm:

```text
Id
CreatedAt
CreatedBy
UpdatedAt
UpdatedBy
IsDeleted
```

---

# 38. DATABASE NAMING

Dùng naming convention nhất quán.

Ví dụ:

```text
snake_case
```

hoặc:

```text
PascalCase
```

Chọn một convention và dùng xuyên suốt:

```text
Tables
Columns
FK
Indexes
Constraints
API DTO
C# entities
```

Không được trộn lung tung.

---

# 39. KHÔNG ĐƯỢC BỎ QUA QUAN HỆ

Trước khi hoàn thành, tự kiểm tra:

```text
Entity nào không có FK?
Entity nào đáng lẽ phải có FK?
Có bảng N-N không?
Có bảng junction chưa?
Có foreign key sai chiều không?
Có circular dependency không?
Có cascade delete nguy hiểm không?
```

---

# 40. FINAL VERIFICATION

Sau khi generate source, phải tự kiểm tra:

### Backend

```text
dotnet restore
dotnet build
dotnet test
```

### Frontend

```text
npm install
npm run build
```

### Database

Chạy:

```text
database.sql
```

trên MySQL mới hoàn toàn.

Phải đảm bảo:

```text
0 SQL error
0 missing FK
0 missing table
0 duplicate constraint
```

---

# 41. THỨ TỰ THỰC HIỆN

Không được bắt đầu bằng việc tạo React UI ngay.

Thứ tự bắt buộc:

```text
STEP 1
Đọc toàn bộ PDF

↓

STEP 2
Phân tích nghiệp vụ

↓

STEP 3
Xác định entities

↓

STEP 4
Xác định relationships

↓

STEP 5
Xác định workflow

↓

STEP 6
Thiết kế database

↓

STEP 7
Tạo database.sql

↓

STEP 8
Thiết kế backend architecture

↓

STEP 9
Implement backend

↓

STEP 10
Implement frontend

↓

STEP 11
Implement authentication/authorization

↓

STEP 12
Implement file attachment

↓

STEP 13
Implement workflow

↓

STEP 14
Implement tests

↓

STEP 15
Build và verify toàn bộ
```

---

# 42. QUAN TRỌNG: KHÔNG ĐƯỢC HỎI LẠI NHỮNG THỨ ĐÃ CÓ TRONG PDF

Nếu thông tin đã có trong PDF:

**Tự đọc và quyết định theo PDF.**

Chỉ hỏi tôi khi:

```text
PDF thực sự không quy định
AND
quyết định đó ảnh hưởng lớn đến kiến trúc/database/business logic
```

Nếu phải quyết định một phần nhỏ, hãy chọn phương án hợp lý nhất và ghi vào:

```text
docs/business-analysis.md
```

với tag:

```text
[ASSUMPTION]
```

---

# 43. QUY TẮC KHÔNG BỊA NGHIỆP VỤ

Đây là yêu cầu bắt buộc.

Không được:

```text
invent business rules
invent workflow
invent approval levels
invent document types
invent statuses
```

nếu không có căn cứ.

Mọi business rule phải truy được về:

```text
PDF
```

hoặc được đánh dấu:

```text
[ASSUMPTION]
```

---

# 44. KẾT QUẢ CUỐI CÙNG

Tôi muốn nhận được một project hoàn chỉnh:

```text
ReactJS + TypeScript
        ↓
ASP.NET Core Web API
        ↓
Entity Framework Core
        ↓
MySQL
```

với:

```text
Authentication
Authorization
Dashboard
CRUD
Workflow
Business Rules
Document Management
File Attachment
Hội đồng
Đánh giá
Hợp đồng
Báo cáo
Nghiệm thu
Audit Log
Validation
Exception Handling
Swagger
Logging
Testing
Database SQL
ERD
Documentation
```

Tất cả phải dựa trên nghiệp vụ trong PDF.

---

# 45. YÊU CẦU CUỐI CÙNG VỀ SOURCE CODE

Tôi không muốn bạn chỉ đưa:

```text
architecture
pseudo-code
sample code
```

Tôi muốn **SOURCE CODE THỰC TẾ**.

Các file phải có nội dung hoàn chỉnh.

Không được dùng:

```text
// implement here
// TODO
// omitted
// ...
```

để thay thế code thật.

Nếu project quá lớn để generate một lần, hãy chia thành nhiều batch nhưng phải giữ:

```text
consistent architecture
consistent naming
consistent database
consistent API contracts
consistent types
```

và trước mỗi batch phải kiểm tra dependency của batch trước.

---

# 46. SAU KHI ĐỌC PDF

Trước khi viết source code, hãy xuất ra một bản:

## `docs/business-analysis.md`

và trình bày cho tôi:

```text
1. Tổng quan nghiệp vụ
2. Danh sách entity
3. Danh sách bảng
4. Quan hệ giữa bảng
5. Workflow
6. State machine
7. Role
8. Permission
9. Văn bản
10. Hồ sơ
11. Hội đồng
12. Đánh giá
13. Hợp đồng
14. Thực hiện
15. Nghiệm thu
16. File attachment
17. Các biểu mẫu
18. Các business rule
19. Các assumption
```

**Chỉ sau khi hoàn thành bước phân tích này mới bắt đầu generate source.**

---

# 47. MỤC TIÊU CUỐI CÙNG

Hãy coi đây là một hệ thống nghiệp vụ thật để đưa vào sử dụng nội bộ, không phải demo CRUD.

Ưu tiên theo thứ tự:

```text
BUSINESS CORRECTNESS
        >
DATABASE CORRECTNESS
        >
BACKEND CORRECTNESS
        >
WORKFLOW CORRECTNESS
        >
SECURITY
        >
FRONTEND UX/UI
        >
CODE SIMPLICITY
```

Nếu phải lựa chọn giữa:

```text
code đơn giản
```

và:

```text
nghiệp vụ đúng theo PDF
```

thì **luôn ưu tiên nghiệp vụ đúng theo PDF**.
