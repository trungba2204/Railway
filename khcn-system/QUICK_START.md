# Quick Start - Chạy nhanh Hệ thống KHCN

## Prerequisites
- MySQL 8 (running, user: `root`, password: `1234567890`)
- .NET 8 SDK
- Node.js 18+

## 1️⃣ Setup Database (1 lần)

```bash
cd database
mysql -u root -p1234567890 < database.sql
mysql -u root -p1234567890 khcn_system < seed.sql
cd ..
```

## 2️⃣ Chạy Backend

```bash
cd backend
dotnet restore
dotnet run --project src/API
```

✅ Backend ready at: `http://localhost:5000`
- Swagger UI: `http://localhost:5000/swagger`

## 3️⃣ Chạy Frontend (terminal mới)

```bash
cd frontend
npm install   # (1 lần)
npm run dev
```

✅ Frontend ready at: `http://localhost:5173`

## 4️⃣ Đăng nhập

```
Demo credentials:
- Username: admin / Password: admin123
- Username: manager / Password: manager123
- Username: staff / Password: staff123
```

## Các Pages chính

| URL | Mô tả |
|-----|-------|
| `/dashboard` | Trang chủ, thống kê |
| `/nhiem-vu` | Danh sách nhiệm vụ |
| `/nhiem-vu/:id` | Chi tiết nhiệm vụ + workflow |
| `/hoi-dong` | Danh sách hội đồng |
| `/hoi-dong/:id` | Chi tiết hội đồng + thành viên |
| `/nhiem-vu/:id/bao-cao` | Báo cáo của nhiệm vụ |
| `/bao-cao/:id` | Chi tiết báo cáo |

## API Chính

```
🔐 POST   /api/auth/login

📋 GET    /api/nhiem-vu                    (list)
📋 GET    /api/nhiem-vu/:id                (detail)
📋 POST   /api/nhiem-vu                    (create)
📋 PUT    /api/nhiem-vu/:id                (update)
📋 POST   /api/nhiem-vu/:id/change-status  (workflow)

👥 GET    /api/hoidong                     (list)
👥 GET    /api/hoidong/:id                 (detail)
👥 POST   /api/hoidong                     (create)
👥 POST   /api/hoidong/:id/add-member      (add member)
👥 DELETE /api/hoidong/:id/remove-member   (remove)
👥 PUT    /api/hoidong/:id/conclude        (end)

✅ GET    /api/phieuchamdiem/hoi-dong/:id
✅ POST   /api/phieuchamdiem
✅ PUT    /api/phieuchamdiem/:id

📊 GET    /api/baocao/nhiem-vu/:id
📊 POST   /api/baocao
📊 PUT    /api/baocao/:id/submit
📊 PUT    /api/baocao/:id/approve
```

## Troubleshooting

### ❌ Backend: "Access denied for user 'root'"
→ MySQL không chạy hoặc password sai. Check `backend/src/API/appsettings.json`

### ❌ Frontend: Vite error "@/context"
→ Restart `npm run dev`

### ❌ "CORS error" khi gọi API
→ Backend CORS chưa sẵn sàng. Đợi log "Now listening..."

### ❌ 401 Unauthorized
→ Token hết hạn. Refresh page → login lại

## File quan trọng

- `backend/src/API/Program.cs` - Config DI, CORS, Auth
- `backend/src/API/Controllers/*.cs` - API endpoints
- `frontend/src/App.tsx` - Routes
- `frontend/vite.config.ts` - Path alias @/
- `database/database.sql` - Schema

## Next Steps

1. ✅ Tạo form tạo nhiệm vụ mới (`/nhiem-vu/create`)
2. ✅ Thêm file upload cho vân bản đính kèm
3. ✅ Implement audit logging
4. ✅ Viết unit tests (xUnit, Vitest)
5. ✅ Setup Docker Compose

---

**Happy coding!** 🚀
