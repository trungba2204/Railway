# Hệ thống Quản lý Nhiệm vụ KHCN — TCT ĐSVN

Enterprise-grade web system for managing Science & Technology Tasks (Nhiệm vụ Khoa học và Công nghệ) at Vietnam Railways.

**Tech Stack**:
- **Backend**: ASP.NET Core 8, Entity Framework Core, JWT, Clean Architecture
- **Frontend**: React 18 + TypeScript, TanStack Query, React Hook Form, Tailwind CSS, Vite
- **Database**: MySQL 8, 46 tables, InnoDB, utf8mb4

## Quick Start

### Prerequisites
- .NET 8 SDK
- Node.js 18+
- MySQL 8

### Setup

#### 1. Database
```bash
mysql -uroot -p < database/database.sql
mysql -uroot -p khcn_system < database/seed.sql
```

#### 2. Backend
```bash
cd backend
dotnet restore
dotnet run --project src/API/KHCN.Api.csproj
# Runs on http://localhost:5000
# Swagger: http://localhost:5000/swagger
```

#### 3. Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### Login
- Username: `admin`
- Password: `any`

## Project Structure

```
khcn-system/
├── database/
│   ├── database.sql        (46 tables schema)
│   ├── database-erd.md     (Entity relationships)
│   └── seed.sql            (Demo data)
├── docs/
│   └── business-analysis.md (158-page PDF analysis)
├── backend/
│   ├── KHCN.sln
│   └── src/
│       ├── Domain/         (Entities)
│       ├── Application/    (DTOs, Services)
│       ├── Infrastructure/ (DbContext, Repos)
│       └── API/            (Controllers)
├── frontend/
│   └── src/
│       ├── pages/          (Route components)
│       ├── components/     (Reusable UI)
│       ├── services/       (API client)
│       ├── context/        (Auth state)
│       └── types/          (TypeScript interfaces)
└── SETUP_GUIDE.md          (Detailed setup)
```

## Features

- **Workflow Management**: Multi-stage state machine (propose → execute → review → conclude)
- **Role-Based Authorization**: ADMIN, MANAGER, STAFF, REVIEWER, USER
- **Multi-Tier Evaluation**: Base-level + Corporate-level review process
- **Document Management**: File attachments, Audit logging
- **Financial Tracking**: Budget categories, Fixed coefficients, Recovery rules (40% minimum)

## Next Steps

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed architecture and implementation roadmap.

---

**Generated**: August 2026  
**Status**: MVP (Minimum Viable Product) — Core API + Auth + UI scaffolding
