# Full System Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the frontend, refactor cross-cutting backend concerns, extend the database, and add the new domain modules (News, Documents, Calendar, Policy Q&A, Media, Search, User management, Roles, Department, Party cell) described in the design spec — while keeping the existing task-workflow module (NhiemVu/HoiDong/BaoCao) working throughout.

**Architecture:** ASP.NET Core 8 Clean Architecture backend (`Domain` → `Application` → `Infrastructure` → `API`) unchanged in shape; new modules follow the exact pattern already used by `NhiemVu` (Entity → inline `OnModelCreating` mapping → DTO → Service interface + implementation → `[ApiController]`). React 18 + TypeScript frontend keeps its current `pages/ → services/ → types/` structure; new UI primitives are added to `components/ui/` and reused everywhere, so later phases consume infrastructure Phase 1–3 build.

**Tech Stack:** ASP.NET Core 8, EF Core (MySQL via Pomelo), JWT auth, xUnit (new). React 18, TypeScript, Vite, TanStack Query, React Hook Form, Tailwind CSS, Vitest + React Testing Library (new).

**Spec:** `khcn-system/docs/superpowers/specs/2026-08-13-full-system-redesign-design.md`

## Global Constraints

- Pagination envelope (all list endpoints): `{ "items": T[], "totalCount": number, "page": number, "pageSize": number }`, request params `page` (default 1), `pageSize` (default 20, max 100). (Spec §27.0)
- Error envelope (all non-2xx): `{ "success": false, "message": string, "code": string, "errors": [{ "field": string, "message": string }] }`. (Spec §27.0)
- Roles are exactly `ADMIN`, `MANAGER`, `STAFF`, `REVIEWER`, `USER` — no new role-table redesign. (Spec §16)
- `VanBan`'s 5 original business fields (`Nam`, `SoHieuVanBan`, `TrichYeuVanBan`, `NguoiKy`, `NgayBanHanh`) stay as-is; only technical workflow fields (`Status`, `ApprovedBy`, `ApprovedAt`, `RejectReason`) are added. (Spec §9, §29 A2)
- Colors: navy primary scale + red/orange accent scale, semantic status colors reused everywhere (success/warning/danger/info). (Spec §2)
- `database.sql` is the source of truth for schema (no EF Core `Migrations/` folder exists in this repo despite `db.Database.Migrate()` being called at startup — that call is currently a no-op since there are zero migrations). New tables/columns are added as new numbered SQL files under `database/migrations/`, applied manually, exactly like the existing project convention — do not introduce `dotnet ef migrations add` as a new pattern.
- Every new/changed page must keep working for anonymous 401 → redirect-to-login and role-forbidden → 403 page behavior already established.
- Frontend duplicate `.js` files (dead code shadowing `.tsx`/`.ts`) must be deleted before other frontend work, so grep/read tools don't pick up stale code.

---

## Breaking Changes & Compatibility Register

Reviewed against: (1) preserve existing functionality, (2) preserve API compatibility, (3) preserve database data, (4) refactor safely, (5) improve architecture, (6) improve UI — in that priority order. Every entry below is a place the original draft either changed observable behavior or needed a specific safeguard to avoid doing so. Items marked **REQUIRES SIGN-OFF** must be confirmed before their task is implemented — the task text has been updated to stop and wait rather than proceed on an assumption.

| # | Change | Where | Risk if wrong | Resolution in this revision |
|---|---|---|---|---|
| BC-1 | Adding `[Authorize(Roles=...)]` to `NhiemVu.Create/Update`, `HoiDong` writes, `BaoCao.Create/Update`, `FileUpload.Upload/Delete` narrows "any authenticated user" down to `STAFF,MANAGER,ADMIN`. Seed data (`database/seed.sql:31`) has a live `USER`-role account (`donvi.chutri` — "đơn vị chủ trì", the host organization) whose actual current business role may include submitting on its own unit's behalf. | Task 3.4 | If `donvi.chutri`-class accounts are meant to create/update records themselves, this silently locks them out — a real business-rule break, not a bug fix. | **REQUIRES SIGN-OFF.** Task 3.4 now verifies actual role usage against seed data first and defaults to the *non-breaking* posture (no new restriction on Create/Update) until confirmed. Only the one unambiguous gap — `BaoCao.Approve` having **zero** role check, letting any authenticated user self-approve any report — is treated as a bug fix, not a business-rule change, and is applied without waiting (see BC-1a). |
| BC-1a | `BaoCao.Approve` currently has no role restriction at all. | Task 3.4 | Low — this is presence of an approval action with no gate, not an intentional open workflow; no plausible legitimate business rule requires *any* authenticated user to approve *any* report. | Applied without sign-off, framed explicitly as a security-gap fix, not a scope-narrowing. |
| BC-2 | Original plan restricted the **entire** `AuditLogController` (its only action, `GetByEntity`) to `MANAGER,ADMIN`. | Task 3.4 (original) | **Confirmed break.** `AuditHistory.tsx` calls exactly this endpoint and is embedded in `NhiemVu/DetailPage.tsx`, `HoiDong/DetailPage.tsx`, `BaoCao/DetailPage.tsx` — pages STAFF/USER already view today. Restricting it removes an existing, working feature for those roles. | **Fixed in this revision.** `GetByEntity` stays at the bare class-level `[Authorize]` (all authenticated, and it's already scoped to one entity — not a bulk browse). A **new, separate** endpoint (`GET /api/audit-log/all`, paginated, `MANAGER,ADMIN`) is added instead for the Phase 16 admin browsing page, so the admin feature and the existing per-record history feature are no longer the same endpoint. |
| BC-3 | Adding `[Authorize(Roles=...)]` to `PhieuChamDiemController` (not in the original Task 3.4 scope at all — found during this review). | Task 3.4 (addition) | Currently any authenticated user can create/update/delete scoring sheets for any council. Same shape as BC-1a — a gap, not a designed-open workflow (scoring sheets are inherently council-internal). | Added to Task 3.4: `Create/Update/Delete` → `MANAGER,ADMIN` (same tier as `HoiDong` writes), applied without sign-off as a bug fix, consistent with BC-1a's reasoning. |
| BC-4 | `GET /api/nhiem-vu` (and, per Phase 16, `HoiDong`/`BaoCao`/`CaNhan`/`AuditLog` lists) changes response body shape from a bare array to `{ items, totalCount, page, pageSize }`. | Task 3.5, Task 16.1 | Breaks any consumer that isn't updated in lockstep. Phase 1's audit found the FE is the *only* consumer (no mobile app, no external integration referenced anywhere in the repo). | Accepted as an intentional, non-backward-compatible contract change, shipped as one commit per endpoint containing both the BE shape change and the matching FE update (already how Task 3.5/16.1 were written) so there's never a deployed window where FE and BE disagree. **Flagged, not gated** — no external consumer exists to break, per the Phase 1 audit; revisit if that changes. |
| BC-5 | Adding `Status/ApprovedBy/ApprovedAt/RejectReason` to `VanBan` with `Status DEFAULT 'DRAFT'`. | Task 6.1 (original) | **Confirmed data-integrity problem, not just risk.** A `DEFAULT 'DRAFT'` applies to *existing* rows on `ALTER TABLE`, silently reclassifying documents that were already final under the old no-workflow model as unapproved drafts — they'd disappear from any "approved documents" view built in Phase 6, even though nothing about them actually changed. | **Fixed in this revision.** Migration now sets `DEFAULT 'DRAFT'` for the column (governs *future* inserts) but immediately backfills all pre-existing rows to `'APPROVED'` in the same migration file, preserving their existing effective state. See revised Task 6.1 Step 2. |
| BC-6 | Primary color token changes from maroon (`#7A1F2B`) to navy (`#0B1E3D`). | Task 2.1 | Visual-only, no data/business-logic risk. Every component already uses the semantic `bg-primary`/`text-primary` classes (confirmed by reading `LoginPage.tsx`, `NhiemVu/ListPage.tsx`, `globals.css`), so the change cascades with zero component edits. | Not a functional breaking change — listed here only for completeness per priority 6 (Improve UI) being explicitly last. No sign-off needed; this is the approved design spec's own direction (§2). |
| BC-7 | `.js` duplicate file deletion (Task 1.1), Vite proxy rewrite fix (Task 1.2). | Phase 1 | Low — both are guarded by a build/type-check verification step before commit, and the proxy rewrite is currently provably unused (FE calls an absolute URL, not the proxy path). | No sign-off needed; each task's own Step 3/4 verification is the safeguard. |

**Rule going forward:** any task below that touches an existing `[Authorize]` attribute, an existing response shape, or an existing column's data semantics must add its own row to this table before being implemented, even if it's discovered mid-execution rather than during this review.

---

## PHASE 1 — Project architecture

### Task 1.1: Remove dead duplicate frontend files, confirm live build set

**Files:**
- Delete: `frontend/src/App.js`, `frontend/src/main.js`, `frontend/src/services/api.js`, `frontend/src/types/api.js`, `frontend/src/context/AuthContext.js`, `frontend/src/components/AuditHistory.js`, `frontend/src/components/FileAttachments.js`, `frontend/src/components/Layout.js`, `frontend/src/components/WorkflowTimeline.js`, `frontend/src/components/ui/BackLink.js`, `frontend/src/components/ui/EmptyState.js`, `frontend/src/components/ui/ErrorState.js`, `frontend/src/components/ui/LoadingState.js`, `frontend/src/components/ui/PageHeader.js`, `frontend/src/components/ui/SectionCard.js`, `frontend/src/components/ui/StatusBadge.js`, `frontend/src/components/ui/index.js`, `frontend/src/pages/BaoCao/CreatePage.js`, `frontend/src/pages/BaoCao/DetailPage.js`, `frontend/src/pages/BaoCao/ListPage.js`, `frontend/src/pages/Dashboard.js`, `frontend/src/pages/HoiDong/ChamDiemPage.js`, `frontend/src/pages/HoiDong/CreatePage.js`, `frontend/src/pages/HoiDong/DetailPage.js`, `frontend/src/pages/HoiDong/ListPage.js`, `frontend/src/pages/LoginPage.js`, `frontend/src/pages/NhiemVu/CreatePage.js`, `frontend/src/pages/NhiemVu/DetailPage.js`, `frontend/src/pages/NhiemVu/ListPage.js`

**Interfaces:** None — pure deletion, no behavior change.

- [ ] **Step 1: Confirm the `.tsx`/`.ts` set is what Vite actually serves**

Run: `grep -n "main" /Users/quanden/Downloads/Railway/khcn-system/frontend/index.html`
Expected: `<script type="module" src="/src/main.tsx"></script>` — confirms `.js` siblings are unreferenced dead files.

- [ ] **Step 2: Delete every `.js` file listed above**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system/frontend/src
rm App.js main.js services/api.js types/api.js context/AuthContext.js \
   components/AuditHistory.js components/FileAttachments.js components/Layout.js components/WorkflowTimeline.js \
   components/ui/BackLink.js components/ui/EmptyState.js components/ui/ErrorState.js components/ui/LoadingState.js \
   components/ui/PageHeader.js components/ui/SectionCard.js components/ui/StatusBadge.js components/ui/index.js \
   pages/BaoCao/CreatePage.js pages/BaoCao/DetailPage.js pages/BaoCao/ListPage.js pages/Dashboard.js \
   pages/HoiDong/ChamDiemPage.js pages/HoiDong/CreatePage.js pages/HoiDong/DetailPage.js pages/HoiDong/ListPage.js \
   pages/LoginPage.js pages/NhiemVu/CreatePage.js pages/NhiemVu/DetailPage.js pages/NhiemVu/ListPage.js
```

- [ ] **Step 3: Verify the app still builds and type-checks**

Run: `cd /Users/quanden/Downloads/Railway/khcn-system/frontend && npm run type-check && npm run build`
Expected: both succeed with zero errors (proves nothing imported the `.js` files).

- [ ] **Step 4: Commit**

```bash
git add -A frontend/src
git commit -m "chore: remove dead duplicate .js files shadowed by .tsx/.ts"
```

### Task 1.2: Env-driven API base URL + fix Vite proxy

**Files:**
- Create: `frontend/.env.example`
- Modify: `frontend/src/services/api.ts:1-4`
- Modify: `frontend/vite.config.ts`

**Interfaces:**
- Produces: `import.meta.env.VITE_API_BASE_URL` consumed by every service module added in later phases (always import the shared `api` instance from `services/api.ts`, never construct a new axios instance).

- [ ] **Step 1: Add the env file**

```bash
# frontend/.env.example
VITE_API_BASE_URL=http://localhost:5000/api
```

- [ ] **Step 2: Update `services/api.ts` to read it**

Replace `frontend/src/services/api.ts:4`:
```ts
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api'
```

- [ ] **Step 3: Fix the Vite dev proxy so it stops stripping `/api`**

Backend routes are declared as `[Route("api/...")]` already (e.g. `api/nhiem-vu`), so the proxy must forward the path unchanged. Replace the `proxy` block in `frontend/vite.config.ts`:
```ts
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
    },
  },
},
```
(Removes the `rewrite: (path) => path.replace(/^\/api/, '')` line that would have produced double-stripped, 404-ing requests once anything relies on the proxy instead of the absolute base URL.)

- [ ] **Step 4: Verify manually**

Run: `cd /Users/quanden/Downloads/Railway/khcn-system/frontend && cp .env.example .env.local && npm run dev` — open the app, log in, confirm the Nhiệm vụ list still loads (Network tab shows requests to `http://localhost:5000/api/nhiem-vu`).

- [ ] **Step 5: Commit**

```bash
git add frontend/.env.example frontend/src/services/api.ts frontend/vite.config.ts
git commit -m "fix: make API base URL env-driven, fix dev proxy path rewrite"
```

### Task 1.3: Backend xUnit test project scaffold

**Files:**
- Create: `backend/tests/KHCN.UnitTests/KHCN.UnitTests.csproj`
- Create: `backend/tests/KHCN.UnitTests/PlaceholderPassTest.cs` (deleted again in Task 1.4 once a real test replaces it — this step only proves the harness runs)
- Modify: `backend/KHCN.sln`

**Interfaces:** Produces: a working `dotnet test` target every later backend task adds tests into.

- [ ] **Step 1: Create the test project**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system/backend
mkdir -p tests/KHCN.UnitTests
cat > tests/KHCN.UnitTests/KHCN.UnitTests.csproj <<'EOF'
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net8.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
    <IsPackable>false</IsPackable>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.11.1" />
    <PackageReference Include="xunit" Version="2.9.2" />
    <PackageReference Include="xunit.runner.visualstudio" Version="2.8.2" />
    <PackageReference Include="Microsoft.EntityFrameworkCore.InMemory" Version="8.0.8" />
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="../../src/Api/KHCN.Api.csproj" />
    <ProjectReference Include="../../src/Application/KHCN.Application.csproj" />
    <ProjectReference Include="../../src/Infrastructure/KHCN.Infrastructure.csproj" />
    <ProjectReference Include="../../src/Domain/KHCN.Domain.csproj" />
  </ItemGroup>

</Project>
EOF
```

- [ ] **Step 2: Add a trivial smoke test**

```csharp
// backend/tests/KHCN.UnitTests/PlaceholderPassTest.cs
namespace KHCN.UnitTests;

public class PlaceholderPassTest
{
    [Fact]
    public void Xunit_Harness_Runs()
    {
        Assert.True(true);
    }
}
```

- [ ] **Step 3: Add the project to the solution and verify it runs**

Run:
```bash
cd /Users/quanden/Downloads/Railway/khcn-system/backend
dotnet sln KHCN.sln add tests/KHCN.UnitTests/KHCN.UnitTests.csproj
dotnet test tests/KHCN.UnitTests/KHCN.UnitTests.csproj
```
Expected: `Passed! - Failed: 0, Passed: 1`.

- [ ] **Step 4: Commit**

```bash
git add backend/KHCN.sln backend/tests/KHCN.UnitTests
git commit -m "chore: scaffold KHCN.UnitTests xUnit project"
```

### Task 1.4: Standard error envelope

**Files:**
- Modify: `backend/src/API/Middleware/ExceptionHandlingMiddleware.cs`
- Create: `backend/src/Application/Common/ApiError.cs`
- Create: `backend/src/Application/Common/ApiException.cs`
- Delete: `backend/tests/KHCN.UnitTests/PlaceholderPassTest.cs`
- Create: `backend/tests/KHCN.UnitTests/Middleware/ExceptionHandlingMiddlewareTests.cs`

**Interfaces:**
- Produces: `ApiError { bool Success, string Message, string Code, List<ApiFieldError> Errors }`, `ApiFieldError { string Field, string Message }`, and `ApiException(string code, string message, int statusCode = 400, List<ApiFieldError>? errors = null)` — every later controller/service that needs a specific error `code` throws `ApiException`, everything else falls back to the existing exception-type mapping.

- [ ] **Step 1: Define the envelope types**

```csharp
// backend/src/Application/Common/ApiError.cs
namespace KHCN.Application.Common;

public class ApiFieldError
{
    public string Field { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public class ApiError
{
    public bool Success { get; set; } = false;
    public string Message { get; set; } = string.Empty;
    public string Code { get; set; } = "ERROR";
    public List<ApiFieldError> Errors { get; set; } = new();
}
```

```csharp
// backend/src/Application/Common/ApiException.cs
namespace KHCN.Application.Common;

public class ApiException : Exception
{
    public string Code { get; }
    public int StatusCode { get; }
    public List<ApiFieldError> Errors { get; }

    public ApiException(string code, string message, int statusCode = 400, List<ApiFieldError>? errors = null)
        : base(message)
    {
        Code = code;
        StatusCode = statusCode;
        Errors = errors ?? new List<ApiFieldError>();
    }
}
```

- [ ] **Step 2: Write the failing middleware test**

```csharp
// backend/tests/KHCN.UnitTests/Middleware/ExceptionHandlingMiddlewareTests.cs
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.AspNetCore.Hosting;
using Moq;
using KHCN.Api.Middleware;
using KHCN.Application.Common;

namespace KHCN.UnitTests.Middleware;

public class ExceptionHandlingMiddlewareTests
{
    private static async Task<(int StatusCode, ApiError Body)> InvokeWithException(Exception ex)
    {
        var context = new DefaultHttpContext();
        context.Response.Body = new MemoryStream();

        var env = new Mock<IHostEnvironment>();
        env.Setup(e => e.EnvironmentName).Returns("Production");

        var middleware = new ExceptionHandlingMiddleware(
            _ => throw ex,
            NullLogger<ExceptionHandlingMiddleware>.Instance,
            env.Object);

        await middleware.InvokeAsync(context);

        context.Response.Body.Seek(0, SeekOrigin.Begin);
        var json = await new StreamReader(context.Response.Body).ReadToEndAsync();
        var body = JsonSerializer.Deserialize<ApiError>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true })!;
        return (context.Response.StatusCode, body);
    }

    [Fact]
    public async Task ApiException_ReturnsItsOwnCodeAndStatus()
    {
        var (status, body) = await InvokeWithException(
            new ApiException("INVALID_STATE_TRANSITION", "Không thể chuyển trạng thái.", 409));

        Assert.Equal(409, status);
        Assert.False(body.Success);
        Assert.Equal("INVALID_STATE_TRANSITION", body.Code);
        Assert.Equal("Không thể chuyển trạng thái.", body.Message);
    }

    [Fact]
    public async Task UnhandledException_ReturnsGenericMessageInProduction()
    {
        var (status, body) = await InvokeWithException(new InvalidCastException("boom"));

        Assert.Equal(500, status);
        Assert.Equal("INTERNAL_ERROR", body.Code);
        Assert.Equal("Đã xảy ra lỗi hệ thống.", body.Message);
    }
}
```

- [ ] **Step 3: Run it to confirm it fails**

Run: `dotnet test backend/tests/KHCN.UnitTests --filter ExceptionHandlingMiddlewareTests`
Expected: FAIL — `ApiError`/response shape doesn't match yet, and `Moq` isn't referenced yet.

Add `Moq` to the test csproj (`<PackageReference Include="Moq" Version="4.20.72" />`) as part of this step.

- [ ] **Step 4: Rewrite the middleware to emit the standard envelope**

Replace `backend/src/API/Middleware/ExceptionHandlingMiddleware.cs`:
```csharp
using System.Net;
using System.Text.Json;
using KHCN.Application.Common;

namespace KHCN.Api.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;
    private readonly IHostEnvironment _env;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger, IHostEnvironment env)
    {
        _next = next;
        _logger = logger;
        _env = env;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception while processing {Method} {Path}",
                context.Request.Method, context.Request.Path);
            await WriteErrorResponseAsync(context, ex);
        }
    }

    private async Task WriteErrorResponseAsync(HttpContext context, Exception ex)
    {
        var (statusCode, code, message, errors) = ex switch
        {
            ApiException apiEx => (apiEx.StatusCode, apiEx.Code, apiEx.Message, apiEx.Errors),
            ArgumentException => ((int)HttpStatusCode.BadRequest, "BAD_REQUEST", ex.Message, new List<ApiFieldError>()),
            UnauthorizedAccessException => ((int)HttpStatusCode.Unauthorized, "UNAUTHORIZED", ex.Message, new List<ApiFieldError>()),
            KeyNotFoundException => ((int)HttpStatusCode.NotFound, "NOT_FOUND", ex.Message, new List<ApiFieldError>()),
            InvalidOperationException => ((int)HttpStatusCode.Conflict, "CONFLICT", ex.Message, new List<ApiFieldError>()),
            _ => ((int)HttpStatusCode.InternalServerError, "INTERNAL_ERROR",
                  _env.IsDevelopment() ? ex.Message : "Đã xảy ra lỗi hệ thống.", new List<ApiFieldError>())
        };

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = statusCode;

        var payload = new ApiError { Success = false, Message = message, Code = code, Errors = errors };
        await context.Response.WriteAsync(JsonSerializer.Serialize(payload,
            new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase }));
    }
}
```

- [ ] **Step 5: Run tests again to confirm they pass**

Run: `dotnet test backend/tests/KHCN.UnitTests --filter ExceptionHandlingMiddlewareTests`
Expected: `Passed! - Failed: 0, Passed: 2`.

- [ ] **Step 6: Delete the placeholder test and commit**

```bash
rm backend/tests/KHCN.UnitTests/PlaceholderPassTest.cs
git add backend/src/API/Middleware/ExceptionHandlingMiddleware.cs backend/src/Application/Common/ApiError.cs \
        backend/src/Application/Common/ApiException.cs backend/tests/KHCN.UnitTests
git commit -m "feat: standard {success,message,code,errors} error envelope"
```

---

## PHASE 2 — Design system

### Task 2.1: Navy/accent color tokens

**Files:**
- Modify: `frontend/tailwind.config.ts`
- Modify: `frontend/src/styles/globals.css:11-20` (body defaults, `::selection`)

**Interfaces:** Produces: `bg-primary`/`text-primary`/`border-primary` (now navy, was maroon `#7A1F2B`) and new `bg-accent`/`text-accent` scale — every existing component already uses the semantic `primary`/`success`/`warning`/`danger`/`info` class names (confirmed in `LoginPage.tsx`, `NhiemVu/ListPage.tsx`, `Layout.tsx`), so this token swap cascades automatically; no component files need touching for the recolor itself.

- [ ] **Step 1: Update the palette in `tailwind.config.ts`**

Replace the `colors.primary` block and add `colors.accent`:
```ts
colors: {
  primary: {
    DEFAULT: '#0B1E3D',
    hover: '#0F2A54',
    light: '#EAF0FA',
    50: '#EAF0FA',
    100: '#C7D6EE',
    600: '#0B1E3D',
    700: '#08152C',
  },
  accent: {
    DEFAULT: '#C0361C',
    hover: '#A32D16',
    light: '#FCE9E3',
    50: '#FCE9E3',
    100: '#F6C7B7',
    600: '#C0361C',
    700: '#8F2812',
  },
  surface: '#FFFFFF',
  background: '#F7F6F5',
  border: {
    DEFAULT: '#E4E1DE',
    strong: '#CFCAC5',
  },
  text: {
    primary: '#20201F',
    secondary: '#575450',
    muted: '#8B8781',
  },
  success: { DEFAULT: '#1E7A46', light: '#E7F5EC' },
  warning: { DEFAULT: '#9A6400', light: '#FCF1DC' },
  danger: { DEFAULT: '#B3261E', light: '#FBEAE9' },
  info: { DEFAULT: '#2A5C8A', light: '#EAF1F8' },
},
```

- [ ] **Step 2: Add an `.btn-accent` utility for the new accent scale**

Append to the `@layer components` block in `frontend/src/styles/globals.css`:
```css
.btn-accent {
  @apply btn bg-accent text-white hover:bg-accent-hover;
}
```

- [ ] **Step 3: Verify visually**

Run: `cd /Users/quanden/Downloads/Railway/khcn-system/frontend && npm run dev` — open `/login` and `/nhiem-vu`, confirm buttons/links/active-nav are now navy instead of maroon, no layout break.

- [ ] **Step 4: Commit**

```bash
git add frontend/tailwind.config.ts frontend/src/styles/globals.css
git commit -m "feat: switch primary palette to navy, add accent red/orange scale"
```

### Task 2.2: Vitest + React Testing Library setup

**Files:**
- Modify: `frontend/package.json`
- Create: `frontend/vitest.config.ts`
- Create: `frontend/src/test/setup.ts`

**Interfaces:** Produces: `npm run test` command every later frontend component/page task uses for its own tests.

- [ ] **Step 1: Install dependencies**

Run:
```bash
cd /Users/quanden/Downloads/Railway/khcn-system/frontend
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

- [ ] **Step 2: Add the Vitest config**

```ts
// frontend/vitest.config.ts
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
    },
  }),
)
```

```ts
// frontend/src/test/setup.ts
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 3: Add the `test` script**

In `frontend/package.json` `"scripts"`, add: `"test": "vitest run"`.

- [ ] **Step 4: Prove the harness runs with a throwaway test, then delete it**

```bash
cat > frontend/src/test/setup.test.tsx <<'EOF'
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'

describe('vitest harness', () => {
  it('renders', () => {
    render(<div>ok</div>)
    expect(screen.getByText('ok')).toBeInTheDocument()
  })
})
EOF
cd frontend && npm run test
rm src/test/setup.test.tsx
```
Expected before delete: `1 passed`.

- [ ] **Step 5: Commit**

```bash
git add frontend/package.json frontend/package-lock.json frontend/vitest.config.ts frontend/src/test/setup.ts
git commit -m "chore: add Vitest + React Testing Library"
```

### Task 2.3: `Button`, `Badge`, `Pagination` primitives

**Files:**
- Create: `frontend/src/components/ui/Button.tsx`
- Create: `frontend/src/components/ui/Button.test.tsx`
- Create: `frontend/src/components/ui/Pagination.tsx`
- Create: `frontend/src/components/ui/Pagination.test.tsx`
- Modify: `frontend/src/components/ui/index.ts`

**Interfaces:**
- Produces: `<Button variant={'primary'|'secondary'|'danger'|'accent'|'ghost'} size={'sm'|'md'} loading?: boolean />` (wraps the existing `.btn-*`/`.btn-md`/`.btn-sm` CSS classes so every future page uses one component instead of raw `<button className="btn-primary btn-md">`), `<Pagination page: number, pageSize: number, totalCount: number, onPageChange: (page: number) => void />`, both consumed starting in Phase 2 Task 2.4 (`Table`) and every list page from Phase 4 onward.

- [ ] **Step 1: Write the failing `Button` test**

```tsx
// frontend/src/components/ui/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('renders children and fires onClick', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Lưu</Button>)
    fireEvent.click(screen.getByRole('button', { name: 'Lưu' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disables and shows loading state without firing onClick', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick} loading>Lưu</Button>)
    const btn = screen.getByRole('button')
    expect(btn).toBeDisabled()
    fireEvent.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: Run it to confirm it fails**

Run: `cd /Users/quanden/Downloads/Railway/khcn-system/frontend && npm run test -- Button`
Expected: FAIL — `./Button` doesn't exist.

- [ ] **Step 3: Implement `Button`**

```tsx
// frontend/src/components/ui/Button.tsx
import { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

type Variant = 'primary' | 'secondary' | 'danger' | 'accent' | 'ghost'
type Size = 'sm' | 'md'

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: Variant
  size?: Size
  loading?: boolean
  children: ReactNode
}

const variantClass: Record<Variant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger',
  accent: 'btn-accent',
  ghost: 'btn-ghost',
}

const sizeClass: Record<Size, string> = {
  sm: 'btn-sm',
  md: 'btn-md',
}

export function Button({ variant = 'primary', size = 'md', loading = false, disabled, children, ...rest }: ButtonProps) {
  return (
    <button
      className={`${variantClass[variant]} ${sizeClass[size]}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <Loader2 size={14} className="animate-spin" />}
      {children}
    </button>
  )
}
```

- [ ] **Step 4: Run test again to confirm it passes**

Run: `npm run test -- Button`
Expected: `2 passed`.

- [ ] **Step 5: Write the failing `Pagination` test**

```tsx
// frontend/src/components/ui/Pagination.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Pagination } from './Pagination'

describe('Pagination', () => {
  it('shows current range and calls onPageChange for next page', () => {
    const onPageChange = vi.fn()
    render(<Pagination page={1} pageSize={20} totalCount={45} onPageChange={onPageChange} />)
    expect(screen.getByText(/1–20/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Trang sau' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('disables "previous" on page 1 and "next" on the last page', () => {
    const { rerender } = render(<Pagination page={1} pageSize={20} totalCount={45} onPageChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Trang trước' })).toBeDisabled()

    rerender(<Pagination page={3} pageSize={20} totalCount={45} onPageChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Trang sau' })).toBeDisabled()
  })
})
```

- [ ] **Step 6: Run it to confirm it fails, then implement `Pagination`**

Run: `npm run test -- Pagination` → FAIL (module missing).

```tsx
// frontend/src/components/ui/Pagination.tsx
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  page: number
  pageSize: number
  totalCount: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, pageSize, totalCount, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const from = totalCount === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, totalCount)

  return (
    <div className="flex items-center justify-between border-t border-border px-5 py-3">
      <p className="text-body-sm text-text-secondary">
        {totalCount === 0 ? 'Không có kết quả' : `${from}–${to} trong tổng số ${totalCount}`}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Trang trước"
          className="btn-secondary btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={14} />
        </button>
        <span className="text-body-sm text-text-secondary">
          Trang {page} / {totalPages}
        </span>
        <button
          type="button"
          aria-label="Trang sau"
          className="btn-secondary btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 7: Run tests again to confirm they pass**

Run: `npm run test -- Pagination`
Expected: `2 passed`.

- [ ] **Step 8: Export both from the barrel file**

Add to `frontend/src/components/ui/index.ts`:
```ts
export { Button } from './Button'
export { Pagination } from './Pagination'
```

- [ ] **Step 9: Commit**

```bash
git add frontend/src/components/ui/Button.tsx frontend/src/components/ui/Button.test.tsx \
        frontend/src/components/ui/Pagination.tsx frontend/src/components/ui/Pagination.test.tsx \
        frontend/src/components/ui/index.ts
git commit -m "feat: add Button and Pagination UI primitives"
```

### Task 2.4: `Table`, `Modal`, `Breadcrumb`, `Tabs` primitives

**Files:**
- Create: `frontend/src/components/ui/Table.tsx`
- Create: `frontend/src/components/ui/Table.test.tsx`
- Create: `frontend/src/components/ui/Modal.tsx`
- Create: `frontend/src/components/ui/Modal.test.tsx`
- Create: `frontend/src/components/ui/Breadcrumb.tsx`
- Create: `frontend/src/components/ui/Tabs.tsx`
- Modify: `frontend/src/components/ui/index.ts`

**Interfaces:**
- Consumes: `Pagination` (Task 2.3).
- Produces: `<Table<T> columns: { key: string, header: string, render: (row: T) => ReactNode }[], rows: T[], rowKey: (row: T) => string|number, onRowClick?: (row: T) => void, page: number, pageSize: number, totalCount: number, onPageChange: (page: number) => void, loading?: boolean, empty?: ReactNode />`, `<Modal open: boolean, onClose: () => void, title: string, children: ReactNode, footer?: ReactNode />`, `<Breadcrumb items: { label: string, to?: string }[] />`, `<Tabs items: { key: string, label: string }[], activeKey: string, onChange: (key: string) => void />`. All consumed starting Phase 4.

- [ ] **Step 1: Write the failing `Table` test**

```tsx
// frontend/src/components/ui/Table.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Table } from './Table'

interface Row { id: number; name: string }
const rows: Row[] = [{ id: 1, name: 'Alpha' }, { id: 2, name: 'Beta' }]
const columns = [{ key: 'name', header: 'Tên', render: (r: Row) => r.name }]

describe('Table', () => {
  it('renders rows and handles row click', () => {
    const onRowClick = vi.fn()
    render(
      <Table columns={columns} rows={rows} rowKey={(r) => r.id} onRowClick={onRowClick}
        page={1} pageSize={20} totalCount={2} onPageChange={vi.fn()} />
    )
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Beta'))
    expect(onRowClick).toHaveBeenCalledWith(rows[1])
  })

  it('shows the empty state when rows is empty and not loading', () => {
    render(
      <Table columns={columns} rows={[]} rowKey={(r: Row) => r.id}
        page={1} pageSize={20} totalCount={0} onPageChange={vi.fn()}
        empty={<div>Không có dữ liệu</div>} />
    )
    expect(screen.getByText('Không có dữ liệu')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Confirm it fails**

Run: `cd /Users/quanden/Downloads/Railway/khcn-system/frontend && npm run test -- Table`
Expected: FAIL — module missing.

- [ ] **Step 3: Implement `Table`**

```tsx
// frontend/src/components/ui/Table.tsx
import { ReactNode } from 'react'
import { Pagination } from './Pagination'
import { LoadingState } from './LoadingState'

interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  align?: 'left' | 'right'
}

interface TableProps<T> {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T) => string | number
  onRowClick?: (row: T) => void
  page: number
  pageSize: number
  totalCount: number
  onPageChange: (page: number) => void
  loading?: boolean
  empty?: ReactNode
}

export function Table<T>({
  columns, rows, rowKey, onRowClick, page, pageSize, totalCount, onPageChange, loading = false, empty,
}: TableProps<T>) {
  if (loading) return <LoadingState />
  if (rows.length === 0) return <>{empty ?? <div className="p-8 text-center text-body-sm text-text-muted">Không có dữ liệu</div>}</>

  return (
    <div className="card overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-5 py-3 text-label text-text-muted ${col.align === 'right' ? 'text-right' : ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={() => onRowClick?.(row)}
              className={`border-b border-border last:border-0 ${onRowClick ? 'cursor-pointer hover:bg-background' : ''}`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-5 py-3.5 text-body-sm text-text-secondary ${col.align === 'right' ? 'text-right' : ''}`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={page} pageSize={pageSize} totalCount={totalCount} onPageChange={onPageChange} />
    </div>
  )
}
```

- [ ] **Step 4: Confirm the test passes**

Run: `npm run test -- Table`
Expected: `2 passed`.

- [ ] **Step 5: Write the failing `Modal` test**

```tsx
// frontend/src/components/ui/Modal.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { Modal } from './Modal'

describe('Modal', () => {
  it('renders content only when open and calls onClose', () => {
    const onClose = vi.fn()
    const { rerender } = render(
      <Modal open={false} onClose={onClose} title="Xác nhận">Nội dung</Modal>
    )
    expect(screen.queryByText('Nội dung')).not.toBeInTheDocument()

    rerender(<Modal open onClose={onClose} title="Xác nhận">Nội dung</Modal>)
    expect(screen.getByText('Nội dung')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /đóng/i }))
    expect(onClose).toHaveBeenCalled()
  })
})
```

- [ ] **Step 6: Confirm it fails, then implement `Modal`**

Run: `npm run test -- Modal` → FAIL.

```tsx
// frontend/src/components/ui/Modal.tsx
import { ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
}

export function Modal({ open, onClose, title, children, footer }: ModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="card w-full max-w-lg shadow-modal">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-h2 text-text-primary">{title}</h2>
          <button type="button" aria-label="Đóng" onClick={onClose} className="text-text-muted hover:text-text-primary">
            <X size={18} />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-border px-5 py-4">{footer}</div>}
      </div>
    </div>
  )
}
```

- [ ] **Step 7: Confirm the test passes**

Run: `npm run test -- Modal`
Expected: `1 passed`.

- [ ] **Step 8: Implement `Breadcrumb` and `Tabs` (no dedicated tests — pure presentational, covered indirectly by page tests in later phases)**

```tsx
// frontend/src/components/ui/Breadcrumb.tsx
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

interface BreadcrumbItem {
  label: string
  to?: string
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="breadcrumb" className="mb-3 flex items-center gap-1.5 text-body-sm text-text-secondary">
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight size={12} className="text-text-muted" />}
          {item.to ? (
            <Link to={item.to} className="hover:text-primary">{item.label}</Link>
          ) : (
            <span className="text-text-primary">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
```

```tsx
// frontend/src/components/ui/Tabs.tsx
interface TabItem {
  key: string
  label: string
}

interface TabsProps {
  items: TabItem[]
  activeKey: string
  onChange: (key: string) => void
}

export function Tabs({ items, activeKey, onChange }: TabsProps) {
  return (
    <div role="tablist" className="flex gap-1 border-b border-border">
      {items.map((item) => (
        <button
          key={item.key}
          role="tab"
          type="button"
          aria-selected={item.key === activeKey}
          onClick={() => onChange(item.key)}
          className={`border-b-2 px-3 py-2 text-body-sm font-medium transition-colors ${
            item.key === activeKey
              ? 'border-primary text-primary'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 9: Export all four from the barrel and commit**

Add to `frontend/src/components/ui/index.ts`:
```ts
export { Table } from './Table'
export { Modal } from './Modal'
export { Breadcrumb } from './Breadcrumb'
export { Tabs } from './Tabs'
```

```bash
git add frontend/src/components/ui/Table.tsx frontend/src/components/ui/Table.test.tsx \
        frontend/src/components/ui/Modal.tsx frontend/src/components/ui/Modal.test.tsx \
        frontend/src/components/ui/Breadcrumb.tsx frontend/src/components/ui/Tabs.tsx \
        frontend/src/components/ui/index.ts
git commit -m "feat: add Table, Modal, Breadcrumb, Tabs UI primitives"
```

---

## PHASE 3 — Global layout

### Task 3.1: Backend — `/api/auth/me` returns roles + permissions, `CurrentUserDto` extended

**Files:**
- Modify: `backend/src/Application/DTOs/AuthDtos.cs`
- Modify: `backend/src/Infrastructure/Services/AuthService.cs`
- Create: `backend/tests/KHCN.UnitTests/Services/AuthServiceTests.cs`

**Interfaces:**
- Produces: `CurrentUserDto { long Id, string Username, string HoTen, List<string> Roles, List<string> Permissions }` — `Permissions` is a flat list like `"news:create"`, `"news:approve"`, `"documents:approve"`, derived server-side from `Roles` via a static map (Task 3.2 uses this on the frontend to hide nav items; no new permission table).

- [ ] **Step 1: Add `Permissions` to the DTO**

Modify `backend/src/Application/DTOs/AuthDtos.cs` — add one line to `CurrentUserDto`:
```csharp
public List<string> Permissions { get; set; } = new();
```

- [ ] **Step 2: Write the failing test for the role→permission derivation**

```csharp
// backend/tests/KHCN.UnitTests/Services/AuthServiceTests.cs
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class AuthServiceTests
{
    [Theory]
    [InlineData("ADMIN", "news:approve")]
    [InlineData("REVIEWER", "documents:approve")]
    [InlineData("STAFF", "news:create")]
    public void PermissionsForRoles_GrantsExpectedPermission(string role, string expectedPermission)
    {
        var permissions = AuthService.PermissionsForRoles(new List<string> { role });
        Assert.Contains(expectedPermission, permissions);
    }

    [Fact]
    public void PermissionsForRoles_UserRoleGetsNoApprovalPermissions()
    {
        var permissions = AuthService.PermissionsForRoles(new List<string> { "USER" });
        Assert.DoesNotContain("news:approve", permissions);
        Assert.DoesNotContain("documents:approve", permissions);
    }
}
```

- [ ] **Step 3: Run it to confirm it fails**

Run: `dotnet test backend/tests/KHCN.UnitTests --filter AuthServiceTests`
Expected: FAIL — `PermissionsForRoles` doesn't exist.

- [ ] **Step 4: Implement the static permission map and wire it into both `LoginAsync` and `GetCurrentUserAsync`**

Add to `backend/src/Infrastructure/Services/AuthService.cs` (as a `public static` method on the class):
```csharp
private static readonly Dictionary<string, string[]> RolePermissions = new()
{
    ["ADMIN"] = new[] {
        "news:create", "news:approve", "documents:create", "documents:approve",
        "calendar:manage", "media:upload", "users:manage", "departments:manage", "party-cells:manage",
    },
    ["MANAGER"] = new[] {
        "news:create", "news:approve", "documents:create", "documents:approve",
        "calendar:manage", "media:upload", "departments:manage", "party-cells:manage",
    },
    ["REVIEWER"] = new[] { "news:approve", "documents:approve", "policy-questions:answer" },
    ["STAFF"] = new[] { "news:create", "documents:create", "media:upload", "policy-questions:answer" },
    ["USER"] = Array.Empty<string>(),
};

public static List<string> PermissionsForRoles(List<string> roles) =>
    roles.SelectMany(r => RolePermissions.TryGetValue(r, out var perms) ? perms : Array.Empty<string>())
         .Distinct()
         .ToList();
```

Then in `LoginAsync`, inside the `response.User` object initializer, add: `Permissions = PermissionsForRoles(roles),`
And in `GetCurrentUserAsync`'s return object, add the equivalent using the already-computed `roles` (extract the roles selection into a local variable first if not already, then reuse it for both `Roles` and `Permissions`).

- [ ] **Step 5: Run tests again to confirm they pass**

Run: `dotnet test backend/tests/KHCN.UnitTests --filter AuthServiceTests`
Expected: `Passed! - Failed: 0, Passed: 4`.

- [ ] **Step 6: Commit**

```bash
git add backend/src/Application/DTOs/AuthDtos.cs backend/src/Infrastructure/Services/AuthService.cs backend/tests/KHCN.UnitTests/Services
git commit -m "feat: derive role-based permissions on CurrentUserDto"
```

### Task 3.2: Frontend — `AuthContext` carries the current user, `LoginResponse` type fixed

**Files:**
- Modify: `frontend/src/types/api.ts:36-44`
- Modify: `frontend/src/context/AuthContext.tsx`
- Modify: `frontend/src/pages/LoginPage.tsx:20-23`
- Create: `frontend/src/context/AuthContext.test.tsx`

**Interfaces:**
- Consumes: `CurrentUserDto` (Task 3.1) — must have identical field names in the FE type: `id, username, hoTen, roles: string[], permissions: string[]`.
- Produces: `useAuth(): { isLoggedIn: boolean, token: string|null, user: CurrentUserDto|null, login: (token: string, user: CurrentUserDto) => void, logout: () => void, hasPermission: (perm: string) => boolean }` — every later nav/route-guard/page task consumes `hasPermission`.

- [ ] **Step 1: Fix the FE types to match the real backend response**

Replace `frontend/src/types/api.ts:36-44`:
```ts
export interface CurrentUserDto {
  id: number
  username: string
  hoTen: string
  roles: string[]
  permissions: string[]
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  expiresIn: number
  user: CurrentUserDto
}
```

- [ ] **Step 2: Write the failing `AuthContext` test**

```tsx
// frontend/src/context/AuthContext.test.tsx
import { render, screen, act } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { AuthProvider, useAuth } from './AuthContext'
import type { CurrentUserDto } from '@/types/api'

const testUser: CurrentUserDto = {
  id: 1, username: 'admin', hoTen: 'Quản trị viên', roles: ['ADMIN'], permissions: ['news:approve', 'users:manage'],
}

function Probe() {
  const { isLoggedIn, user, hasPermission, login, logout } = useAuth()
  return (
    <div>
      <span data-testid="status">{isLoggedIn ? 'in' : 'out'}</span>
      <span data-testid="name">{user?.hoTen ?? ''}</span>
      <span data-testid="can-manage-users">{hasPermission('users:manage') ? 'yes' : 'no'}</span>
      <span data-testid="can-manage-calendar">{hasPermission('calendar:manage') ? 'yes' : 'no'}</span>
      <button onClick={() => login('tok', testUser)}>login</button>
      <button onClick={() => logout()}>logout</button>
    </div>
  )
}

describe('AuthContext', () => {
  it('stores the user on login and derives hasPermission from it', () => {
    render(<AuthProvider><Probe /></AuthProvider>)
    expect(screen.getByTestId('status').textContent).toBe('out')

    act(() => screen.getByText('login').click())
    expect(screen.getByTestId('status').textContent).toBe('in')
    expect(screen.getByTestId('name').textContent).toBe('Quản trị viên')
    expect(screen.getByTestId('can-manage-users').textContent).toBe('yes')
    expect(screen.getByTestId('can-manage-calendar').textContent).toBe('no')

    act(() => screen.getByText('logout').click())
    expect(screen.getByTestId('status').textContent).toBe('out')
    expect(screen.getByTestId('name').textContent).toBe('')
  })
})
```

- [ ] **Step 3: Run it to confirm it fails**

Run: `cd /Users/quanden/Downloads/Railway/khcn-system/frontend && npm run test -- AuthContext`
Expected: FAIL — `login` currently takes only a token, `user`/`hasPermission` don't exist.

- [ ] **Step 4: Rewrite `AuthContext.tsx`**

```tsx
// frontend/src/context/AuthContext.tsx
import React, { createContext, useContext, useState } from 'react'
import type { CurrentUserDto } from '@/types/api'

interface AuthContextType {
  isLoggedIn: boolean
  token: string | null
  user: CurrentUserDto | null
  login: (token: string, user: CurrentUserDto) => void
  logout: () => void
  hasPermission: (permission: string) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function readStoredUser(): CurrentUserDto | null {
  const raw = localStorage.getItem('user')
  return raw ? (JSON.parse(raw) as CurrentUserDto) : null
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [user, setUser] = useState<CurrentUserDto | null>(() => readStoredUser())
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => !!localStorage.getItem('token'))

  const login = (newToken: string, newUser: CurrentUserDto) => {
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
    setIsLoggedIn(true)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    setIsLoggedIn(false)
  }

  const hasPermission = (permission: string) => user?.permissions.includes(permission) ?? false

  return (
    <AuthContext.Provider value={{ isLoggedIn, token, user, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
```

- [ ] **Step 5: Update the one caller, `LoginPage.tsx`**

Replace `frontend/src/pages/LoginPage.tsx:20-23`:
```tsx
    try {
      const res = await authService.login({ username, password })
      login(res.data.token, res.data.user)
      navigate('/dashboard')
```

- [ ] **Step 6: Run tests again to confirm they pass, plus the full suite for regressions**

Run: `npm run test`
Expected: all green, including the new `AuthContext` tests.

- [ ] **Step 7: Commit**

```bash
git add frontend/src/types/api.ts frontend/src/context/AuthContext.tsx frontend/src/context/AuthContext.test.tsx frontend/src/pages/LoginPage.tsx
git commit -m "fix: AuthContext stores CurrentUserDto and derives hasPermission"
```

### Task 3.3: Role-aware `Layout` shell (utility bar, nav filtering, `RoleRoute` guard)

**Files:**
- Modify: `frontend/src/components/Layout.tsx`
- Create: `frontend/src/app/RoleRoute.tsx`
- Create: `frontend/src/app/RoleRoute.test.tsx`
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: `useAuth().user`, `useAuth().hasPermission` (Task 3.2).
- Produces: `<RoleRoute permission?: string, children: ReactNode />` (renders a 403 `ErrorState` instead of children when the current user lacks `permission`; renders children unchanged when `permission` is omitted) — consumed by every module's routes from Phase 5 onward. `NavItem` gains an optional `permission?: string` field; items are filtered out of the sidebar when the user lacks that permission.

- [ ] **Step 1: Write the failing `RoleRoute` test**

```tsx
// frontend/src/app/RoleRoute.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { RoleRoute } from './RoleRoute'

function renderWithAuth(ui: React.ReactNode) {
  return render(<MemoryRouter><AuthProvider>{ui}</AuthProvider></MemoryRouter>)
}

describe('RoleRoute', () => {
  it('renders children when no permission is required', () => {
    renderWithAuth(<RoleRoute>secret content</RoleRoute>)
    expect(screen.getByText('secret content')).toBeInTheDocument()
  })

  it('renders a 403 message when the user lacks the required permission', () => {
    renderWithAuth(<RoleRoute permission="users:manage">secret content</RoleRoute>)
    expect(screen.queryByText('secret content')).not.toBeInTheDocument()
    expect(screen.getByText(/không có quyền/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Confirm it fails**

Run: `cd /Users/quanden/Downloads/Railway/khcn-system/frontend && npm run test -- RoleRoute`
Expected: FAIL — module missing.

- [ ] **Step 3: Implement `RoleRoute`**

```tsx
// frontend/src/app/RoleRoute.tsx
import { ReactNode } from 'react'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

export function RoleRoute({ permission, children }: { permission?: string; children: ReactNode }) {
  const { hasPermission } = useAuth()

  if (permission && !hasPermission(permission)) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <ShieldAlert size={28} className="text-danger" />
        <p className="text-h2 text-text-primary">Không có quyền truy cập</p>
        <p className="text-body-sm text-text-secondary">Bạn không có quyền xem trang này.</p>
      </div>
    )
  }

  return <>{children}</>
}
```

- [ ] **Step 4: Confirm it passes**

Run: `npm run test -- RoleRoute`
Expected: `2 passed`.

- [ ] **Step 5: Add the utility bar + filter nav items by permission + a single-block `Footer` in `Layout.tsx`**

First, create `frontend/src/components/Footer.tsx` (spec §22 — single consolidated block, no columns, no social icons):
```tsx
// frontend/src/components/Footer.tsx
export function Footer() {
  return (
    <footer className="border-t border-border bg-surface px-6 py-4 text-center text-caption text-text-muted">
      <p>Hệ thống Quản lý Nhiệm vụ Khoa học &amp; Công nghệ — Tổng công ty Đường sắt Việt Nam</p>
      <p className="mt-1">Liên hệ: khcn@example.vn · © {new Date().getFullYear()}</p>
    </footer>
  )
}
```
Import it into `Layout.tsx` and render it after `<main className="flex-1 overflow-y-auto">{children}</main>` (as a sibling, inside the right-hand `flex flex-col` column, so it appears once per page below the scrollable content — not inside `<main>` itself).

Modify `frontend/src/components/Layout.tsx`: extend `NavItem` with `permission?: string`, filter `group.items` through `useAuth().hasPermission` before rendering, and add a one-line utility bar above the existing `<aside>` showing the org label + `user.hoTen` + first role badge (uses the already-existing `StatusBadge` primitive, tone `'info'`). Concretely:

```tsx
// add to imports
import { useAuth } from '@/context/AuthContext';
import { StatusBadge } from '@/components/ui';

// extend NavItem
interface NavItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
  permission?: string;
}

// inside Layout(), after `const { logout } = useAuth();` becomes:
const { logout, user, hasPermission } = useAuth();

// inside the nav render, replace `group.items.map(...)` with a filtered list:
{group.items
  .filter((item) => !item.permission || hasPermission(item.permission))
  .map((item) => ( /* unchanged NavLink JSX */ ))}

// in the top <header>, add next to the existing avatar circle:
<div className="flex items-center gap-3">
  <span className="text-body-sm text-text-secondary">{user?.hoTen}</span>
  {user?.roles[0] && <StatusBadge label={user.roles[0]} tone="info" />}
  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-light text-body-sm font-semibold text-primary">
    {user?.hoTen?.[0] ?? 'A'}
  </div>
</div>
```

- [ ] **Step 6: Wire `RoleRoute` into `App.tsx`'s `PrivateRoute` so it's available for later phases' routes**

Modify `frontend/src/App.tsx`'s `PrivateRoute`:
```tsx
function PrivateRoute({ children, permission }: { children: React.ReactNode; permission?: string }) {
  const { isLoggedIn } = useAuth()
  if (!isLoggedIn) return <Navigate to="/login" />
  return <Layout><RoleRoute permission={permission}>{children}</RoleRoute></Layout>
}
```
(No route currently passes `permission` — existing routes are unaffected. Later phases pass e.g. `<PrivateRoute permission="users:manage">`.)

- [ ] **Step 7: Full regression pass**

Run: `npm run test && npm run type-check && npm run build`
Expected: all green; manually smoke-test login → dashboard → nhiem-vu list still work exactly as before (nav items unchanged today since no `permission` is set on any existing `NavItem` yet).

- [ ] **Step 8: Commit**

```bash
git add frontend/src/components/Layout.tsx frontend/src/components/Footer.tsx frontend/src/app/RoleRoute.tsx frontend/src/app/RoleRoute.test.tsx frontend/src/App.tsx
git commit -m "feat: role-aware nav filtering, RoleRoute guard, utility bar, single-block footer"
```

### Task 3.4: Backend RBAC — close the unambiguous approval gaps now, gate the rest on sign-off

**Revised per the Breaking Changes register above (BC-1, BC-1a, BC-2, BC-3).** This task no longer touches `NhiemVuController.Create/Update`, `HoiDongController`'s write actions, or `FileUploadController.Upload/Delete` — those would narrow who can act from "any authenticated user" to `STAFF,MANAGER,ADMIN`, and seed data shows a live `USER`-role account (`donvi.chutri`) whose current reliance on those actions is unverified. Only the two endpoints that are unambiguous bugs (an approval action and council-scoring actions with literally zero role check, not a designed-open workflow) are fixed here. `AuditLogController.GetByEntity` is explicitly left untouched (BC-2) — a **new**, separate admin endpoint is added instead in Task 16.2.

**Files:**
- Modify: `backend/src/API/Controllers/BaoCaoController.cs` (only the `Approve` action)
- Modify: `backend/src/API/Controllers/PhieuChamDiemController.cs` (`Create`/`Update`/`Delete`)
- Create: `backend/tests/KHCN.UnitTests/Controllers/AuthorizationMatrixTests.cs`

**Interfaces:** None new — this only adds `[Authorize(Roles=...)]` to five actions across two controllers; no method signatures change.

- [ ] **Step 0: Confirm the sign-off decision on the deferred scope before proceeding**

Run: `grep -n "user_roles\|role_id" /Users/quanden/Downloads/Railway/khcn-system/database/seed.sql` — confirms `donvi.chutri` is seeded with role `USER` (line 31 as of this review). Do not add `[Authorize(Roles=...)]` to `NhiemVuController.Create/Update/ChangeStatus`, `HoiDongController`'s write actions, or `FileUploadController.Upload/Delete` as part of this plan until the product owner confirms whether `USER`-role accounts are expected to perform those actions. If confirmed **no**, re-open this task with the original broader matrix (spec §27.2) as a follow-up task with its own commit — do not fold it into this one silently.

- [ ] **Step 1: Write the failing authorization-matrix test (reflection-based, checks attributes rather than spinning up the full host)**

```csharp
// backend/tests/KHCN.UnitTests/Controllers/AuthorizationMatrixTests.cs
using System.Reflection;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using KHCN.Api.Controllers;

namespace KHCN.UnitTests.Controllers;

public class AuthorizationMatrixTests
{
    private static AuthorizeAttribute? GetEffectiveAuthorize(MethodInfo method)
    {
        return method.GetCustomAttribute<AuthorizeAttribute>()
            ?? method.DeclaringType!.GetCustomAttribute<AuthorizeAttribute>();
    }

    private static MethodInfo GetAction(Type controller, string methodName) =>
        controller.GetMethod(methodName) ?? throw new Exception($"{controller.Name}.{methodName} not found");

    [Theory]
    [InlineData(typeof(BaoCaoController), nameof(BaoCaoController.Approve), "REVIEWER,MANAGER,ADMIN")]
    [InlineData(typeof(PhieuChamDiemController), nameof(PhieuChamDiemController.Create), "MANAGER,ADMIN")]
    [InlineData(typeof(PhieuChamDiemController), nameof(PhieuChamDiemController.Update), "MANAGER,ADMIN")]
    [InlineData(typeof(PhieuChamDiemController), nameof(PhieuChamDiemController.Delete), "MANAGER,ADMIN")]
    public void Action_RequiresExpectedRoles(Type controllerType, string actionName, string expectedRoles)
    {
        var method = GetAction(controllerType, actionName);
        var attr = GetEffectiveAuthorize(method);

        Assert.NotNull(attr);
        var actualRoles = attr!.Roles?.Split(',').Select(r => r.Trim()).OrderBy(r => r) ?? Enumerable.Empty<string>();
        var expected = expectedRoles.Split(',').Select(r => r.Trim()).OrderBy(r => r);
        Assert.Equal(expected, actualRoles);
    }

    [Fact]
    public void AuditLogController_GetByEntity_StaysAuthenticatedOnly_NotRoleRestricted()
    {
        // BC-2 regression guard: this must NOT gain a Roles restriction, or AuditHistory.tsx
        // breaks for STAFF/USER on NhiemVu/HoiDong/BaoCao detail pages.
        var method = GetAction(typeof(AuditLogController), nameof(AuditLogController.GetByEntity));
        var attr = GetEffectiveAuthorize(method);
        Assert.NotNull(attr);
        Assert.Null(attr!.Roles);
    }
}
```

- [ ] **Step 2: Run it to confirm it fails**

Run: `dotnet test backend/tests/KHCN.UnitTests --filter AuthorizationMatrixTests`
Expected: the four `Action_RequiresExpectedRoles` cases FAIL (no `Roles` set yet on any of them); `AuditLogController_GetByEntity_StaysAuthenticatedOnly_NotRoleRestricted` PASSES already (nothing has touched it) — confirms the regression guard is meaningful before Step 3 touches anything nearby.

- [ ] **Step 3: Add `[Authorize(Roles=...)]` to exactly the five actions in scope**

- `BaoCaoController.cs`: add `[Authorize(Roles = "REVIEWER,MANAGER,ADMIN")]` above `Approve` only (BC-1a — closes the gap where any authenticated user can approve any report). `Create`/`Update` are explicitly left unchanged pending BC-1 sign-off.
- `PhieuChamDiemController.cs`: add `[Authorize(Roles = "MANAGER,ADMIN")]` above `Create`, `Update`, and `Delete` (BC-3). `GetByHoiDong`/`GetById` stay under the class-level bare `[Authorize]`.
- Do **not** touch `NhiemVuController.cs`, `HoiDongController.cs`'s write actions, `FileUploadController.cs`, or `AuditLogController.cs` in this task — see Step 0 and the Breaking Changes register.

- [ ] **Step 4: Run tests again to confirm they pass**

Run: `dotnet test backend/tests/KHCN.UnitTests --filter AuthorizationMatrixTests`
Expected: `Passed! - Failed: 0, Passed: 5`.

- [ ] **Step 5: Full backend regression build**

Run: `cd /Users/quanden/Downloads/Railway/khcn-system/backend && dotnet build && dotnet test`
Expected: builds clean, all tests green.

- [ ] **Step 6: Manual smoke test — a STAFF-role account can no longer approve a report, but can still view audit history**

With the API running: `curl -X PUT http://localhost:5000/api/BaoCao/1/approve -H "Authorization: Bearer <staff-token>"` → expect `403`. Then `curl "http://localhost:5000/api/audit-log?entityType=NhiemVu&entityId=1" -H "Authorization: Bearer <staff-token>"` → expect `200` (proves BC-2 wasn't accidentally reintroduced).

- [ ] **Step 7: Commit**

```bash
git add backend/src/API/Controllers/BaoCaoController.cs backend/src/API/Controllers/PhieuChamDiemController.cs \
        backend/tests/KHCN.UnitTests/Controllers
git commit -m "fix: close BaoCao.Approve and PhieuChamDiem write authorization gaps (BC-1a, BC-3); defer broader RBAC matrix pending sign-off (BC-1)"
```

### Task 3.5: Backend pagination — `PagedResult<T>` applied to existing list endpoints

**Files:**
- Create: `backend/src/Application/Common/PagedResult.cs`
- Modify: `backend/src/API/Controllers/NhiemVuController.cs`
- Modify: `backend/src/Application/Services/Interfaces/INhiemVuService.cs`
- Modify: `backend/src/Infrastructure/Services/NhiemVuService.cs`
- Create: `backend/tests/KHCN.UnitTests/Services/NhiemVuServicePaginationTests.cs`
- Modify: `frontend/src/services/api.ts:36-38`
- Modify: `frontend/src/types/api.ts`
- Modify: `frontend/src/pages/NhiemVu/ListPage.tsx`

**Interfaces:**
- Produces: `PagedResult<T> { List<T> Items, int TotalCount, int Page, int PageSize }` (backend, generic, reused by every later paginated endpoint) and the matching FE type `PagedResult<T> { items: T[], totalCount: number, page: number, pageSize: number }`.
- Consumes (frontend): `Table`/`Pagination` primitives (Phase 2).

This task converts **one** representative existing list endpoint (`GET /api/nhiem-vu`) end-to-end so the pattern is proven; the same `PagedResult<T>`/`Table` combination is reapplied to `HoiDong`, `BaoCao`, `CaNhan` lists as a mechanical follow-up using this exact pattern (tracked as Task 16.1 in Phase 16, so Phase 3 stays focused on proving the mechanism once rather than repeating near-identical task write-ups here). `AuditLog` is deliberately excluded from that follow-up — see BC-2 in the Breaking Changes register: its existing action is left untouched, and a separate new endpoint is built for admin browsing in Task 16.2 instead of retrofitting pagination onto it. This is also a contract-shape change per BC-4 (bare array → `PagedResult<T>`) — accepted as flagged there since the FE is the endpoint's only known consumer.

- [ ] **Step 1: Define `PagedResult<T>` (backend)**

```csharp
// backend/src/Application/Common/PagedResult.cs
namespace KHCN.Application.Common;

public class PagedResult<T>
{
    public List<T> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
}
```

- [ ] **Step 2: Write the failing service test**

```csharp
// backend/tests/KHCN.UnitTests/Services/NhiemVuServicePaginationTests.cs
using Microsoft.EntityFrameworkCore;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class NhiemVuServicePaginationTests
{
    private static KhcnDbContext BuildContextWithRows(int count)
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var db = new KhcnDbContext(options);

        for (var i = 0; i < count; i++)
        {
            db.NhiemVuKhcn.Add(new NhiemVuKhcn
            {
                TenNhiemVu = $"Nhiệm vụ {i}",
                NamKeHoach = 2026,
                TrangThai = "DE_XUAT",
            });
        }
        db.SaveChanges();
        return db;
    }

    [Fact]
    public async Task GetAllAsync_ReturnsRequestedPageAndTotalCount()
    {
        var db = BuildContextWithRows(45);
        var service = new NhiemVuService(db);

        var page1 = await service.GetAllAsync(year: null, status: null, page: 1, pageSize: 20);
        Assert.Equal(20, page1.Items.Count);
        Assert.Equal(45, page1.TotalCount);
        Assert.Equal(1, page1.Page);

        var page3 = await service.GetAllAsync(year: null, status: null, page: 3, pageSize: 20);
        Assert.Equal(5, page3.Items.Count);
    }
}
```

- [ ] **Step 3: Run it to confirm it fails**

Run: `dotnet test backend/tests/KHCN.UnitTests --filter NhiemVuServicePaginationTests`
Expected: FAIL — `GetAllAsync` doesn't accept `page`/`pageSize` yet.

- [ ] **Step 4: Update the interface**

Modify `backend/src/Application/Services/Interfaces/INhiemVuService.cs`:
```csharp
Task<PagedResult<NhiemVuListDto>> GetAllAsync(short? year, string? status, int page, int pageSize);
```
(Add `using KHCN.Application.Common;` to the file.)

- [ ] **Step 5: Update the implementation**

Modify `backend/src/Infrastructure/Services/NhiemVuService.cs`'s `GetAllAsync` — keep the existing `query` filter chain, then replace the final `.Select(...).ToListAsync()` with:
```csharp
var totalCount = await query.CountAsync();

var items = await query
    .OrderByDescending(n => n.NamKeHoach)
    .ThenByDescending(n => n.Id)
    .Skip((page - 1) * pageSize)
    .Take(pageSize)
    .Select(n => new NhiemVuListDto
    {
        Id = n.Id,
        MaNhiemVu = n.MaNhiemVu,
        TenNhiemVu = n.TenNhiemVu,
        NamKeHoach = n.NamKeHoach,
        TrangThai = n.TrangThai,
        DonViChuTriId = n.DonViChuTriId,
        ChuNhiemId = n.ChuNhiemId
    })
    .ToListAsync();

return new PagedResult<NhiemVuListDto> { Items = items, TotalCount = totalCount, Page = page, PageSize = pageSize };
```
(Add `using KHCN.Application.Common;` to the file; update the method signature to accept `int page, int pageSize`.)

- [ ] **Step 6: Run the test again to confirm it passes**

Run: `dotnet test backend/tests/KHCN.UnitTests --filter NhiemVuServicePaginationTests`
Expected: `Passed! - Failed: 0, Passed: 1`.

- [ ] **Step 7: Update the controller to accept and clamp `page`/`pageSize`**

Modify `backend/src/API/Controllers/NhiemVuController.cs`'s `GetAll`:
```csharp
[HttpGet]
public async Task<IActionResult> GetAll([FromQuery] short? year, [FromQuery] string? status,
    [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
{
    page = Math.Max(1, page);
    pageSize = Math.Clamp(pageSize, 1, 100);
    var result = await _nhiemVuService.GetAllAsync(year, status, page, pageSize);
    return Ok(result);
}
```

- [ ] **Step 8: Full backend regression**

Run: `cd /Users/quanden/Downloads/Railway/khcn-system/backend && dotnet build && dotnet test`
Expected: builds clean, all tests green.

- [ ] **Step 9: Frontend — add the `PagedResult<T>` type and update `nhiemVuService.getAll`**

Add to `frontend/src/types/api.ts`:
```ts
export interface PagedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
}
```

Replace `frontend/src/services/api.ts:36-38`:
```ts
export const nhiemVuService = {
  getAll: (year?: number, status?: string, page = 1, pageSize = 20) =>
    api.get<PagedResult<NhiemVuListDto>>('/nhiem-vu', { params: { year, status, page, pageSize } }),
```
(Add `PagedResult, NhiemVuListDto` to the `import type { ... } from '@/types/api'` line at the top of the file.)

- [ ] **Step 10: Wire `NhiemVuListPage` to the new shape using the `Table`/`Pagination` primitives from Phase 2**

Replace the query + rendering in `frontend/src/pages/NhiemVu/ListPage.tsx`: add `const [page, setPage] = useState(1)`, change the `queryKey` to `['nhiem-vu', year, status, page]`, change `select: (res) => res.data as NhiemVuListDto[]` to `select: (res) => res.data` (now typed `PagedResult<NhiemVuListDto>`), rename the destructured `data: nhiemVus` to `data: result`, and replace the raw `<table>` JSX block with:
```tsx
<Table
  columns={[
    { key: 'ma', header: 'Mã nhiệm vụ', render: (nv: NhiemVuListDto) => nv.maNhiemVu || '—' },
    { key: 'ten', header: 'Tên nhiệm vụ', render: (nv: NhiemVuListDto) => nv.tenNhiemVu },
    { key: 'nam', header: 'Năm', render: (nv: NhiemVuListDto) => nv.namKeHoach },
    {
      key: 'status', header: 'Trạng thái',
      render: (nv: NhiemVuListDto) => {
        const meta = statusMeta[nv.trangThai] ?? { label: nv.trangThai, tone: 'neutral' as BadgeTone }
        return <StatusBadge label={meta.label} tone={meta.tone} />
      },
    },
  ]}
  rows={result?.items ?? []}
  rowKey={(nv) => nv.id}
  onRowClick={(nv) => navigate(`/nhiem-vu/${nv.id}`)}
  page={page}
  pageSize={20}
  totalCount={result?.totalCount ?? 0}
  onPageChange={setPage}
  loading={isLoading}
  empty={
    <EmptyState
      title="Chưa có nhiệm vụ nào"
      description="Không tìm thấy nhiệm vụ phù hợp với bộ lọc hiện tại. Hãy thử thay đổi năm hoặc trạng thái."
      action={<button onClick={() => navigate('/nhiem-vu/create')} className="btn-primary btn-sm"><Plus size={14} />Tạo nhiệm vụ mới</button>}
    />
  }
/>
```
(Import `Table` from `@/components/ui`; remove the now-unused `ChevronRight` import and the standalone `isError`/`ErrorState` branch, or keep `ErrorState` as an early return above `<Table>` when `isError` — either is fine as long as it still renders on failure.)

- [ ] **Step 11: Manual verification**

Run: `cd /Users/quanden/Downloads/Railway/khcn-system/frontend && npm run dev` — open `/nhiem-vu` with ≥21 seed rows (or lower `pageSize` temporarily to 2 to test with fewer rows), confirm the pager appears and page 2 loads different rows.

- [ ] **Step 12: Commit**

```bash
git add backend/src/Application/Common/PagedResult.cs backend/src/API/Controllers/NhiemVuController.cs \
        backend/src/Application/Services/Interfaces/INhiemVuService.cs backend/src/Infrastructure/Services/NhiemVuService.cs \
        backend/tests/KHCN.UnitTests/Services/NhiemVuServicePaginationTests.cs \
        frontend/src/types/api.ts frontend/src/services/api.ts frontend/src/pages/NhiemVu/ListPage.tsx
git commit -m "feat: paginate GET /api/nhiem-vu end-to-end, establish PagedResult<T> pattern"
```

---

## PHASE 4 — Homepage

### Task 4.1: Backend — dashboard summary endpoint

**Files:**
- Create: `backend/src/Application/DTOs/DashboardDtos.cs`
- Create: `backend/src/Application/Services/Interfaces/IDashboardService.cs`
- Create: `backend/src/Infrastructure/Services/DashboardService.cs`
- Create: `backend/src/API/Controllers/DashboardController.cs`
- Modify: `backend/src/API/Extensions/ServiceCollectionExtensions.cs` (wherever `AddApplicationServices()` registers the existing `INhiemVuService` etc. — add `IDashboardService`)
- Create: `backend/tests/KHCN.UnitTests/Services/DashboardServiceTests.cs`

**Interfaces:**
- Produces: `GET /api/dashboard/summary` → `DashboardSummaryDto { int TotalNhiemVu, int DangThucHien, int HoanThanh, int HoiDongCount, List<UpcomingEventDto> UpcomingEvents }`. `UpcomingEventDto` is `{ long Id, string Title, DateTime StartAt }` — populated as an empty list until Phase 7 (Calendar) exists; the field is added now so the Homepage page (Task 4.2) doesn't need a second backend round-trip later.

- [ ] **Step 1: Define the DTOs**

```csharp
// backend/src/Application/DTOs/DashboardDtos.cs
namespace KHCN.Application.DTOs;

public class UpcomingEventDto
{
    public long Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public DateTime StartAt { get; set; }
}

public class DashboardSummaryDto
{
    public int TotalNhiemVu { get; set; }
    public int DangThucHien { get; set; }
    public int HoanThanh { get; set; }
    public int HoiDongCount { get; set; }
    public List<UpcomingEventDto> UpcomingEvents { get; set; } = new();
}
```

- [ ] **Step 2: Write the failing service test**

```csharp
// backend/tests/KHCN.UnitTests/Services/DashboardServiceTests.cs
using Microsoft.EntityFrameworkCore;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class DashboardServiceTests
{
    [Fact]
    public async Task GetSummaryAsync_CountsByStatus()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        var db = new KhcnDbContext(options);
        db.NhiemVuKhcn.AddRange(
            new NhiemVuKhcn { TenNhiemVu = "A", NamKeHoach = 2026, TrangThai = "DANG_THUC_HIEN" },
            new NhiemVuKhcn { TenNhiemVu = "B", NamKeHoach = 2026, TrangThai = "HOAN_THANH" },
            new NhiemVuKhcn { TenNhiemVu = "C", NamKeHoach = 2026, TrangThai = "HOAN_THANH" }
        );
        db.HoiDong.Add(new HoiDong { TenHoiDong = "HD1" });
        db.SaveChanges();

        var summary = await new DashboardService(db).GetSummaryAsync();

        Assert.Equal(3, summary.TotalNhiemVu);
        Assert.Equal(1, summary.DangThucHien);
        Assert.Equal(2, summary.HoanThanh);
        Assert.Equal(1, summary.HoiDongCount);
        Assert.Empty(summary.UpcomingEvents);
    }
}
```

- [ ] **Step 3: Run it to confirm it fails**

Run: `dotnet test backend/tests/KHCN.UnitTests --filter DashboardServiceTests`
Expected: FAIL — `DashboardService`/`IDashboardService` don't exist yet. (If `HoiDong` requires a different minimal set of required fields than shown, check `backend/src/Domain/Entities/HoiDong.cs` and adjust the test object initializer to satisfy non-nullable properties — do not change the assertions.)

- [ ] **Step 4: Implement the interface and service**

```csharp
// backend/src/Application/Services/Interfaces/IDashboardService.cs
using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync();
}
```

```csharp
// backend/src/Infrastructure/Services/DashboardService.cs
using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class DashboardService : IDashboardService
{
    private readonly KhcnDbContext _db;

    public DashboardService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        var nhiemVuQuery = _db.NhiemVuKhcn.AsNoTracking().Where(n => !n.IsDeleted);

        return new DashboardSummaryDto
        {
            TotalNhiemVu = await nhiemVuQuery.CountAsync(),
            DangThucHien = await nhiemVuQuery.CountAsync(n => n.TrangThai == "DANG_THUC_HIEN"),
            HoanThanh = await nhiemVuQuery.CountAsync(n => n.TrangThai == "HOAN_THANH"),
            HoiDongCount = await _db.HoiDong.AsNoTracking().CountAsync(),
            UpcomingEvents = new List<UpcomingEventDto>(),
        };
    }
}
```

- [ ] **Step 5: Run the test again to confirm it passes**

Run: `dotnet test backend/tests/KHCN.UnitTests --filter DashboardServiceTests`
Expected: `Passed! - Failed: 0, Passed: 1`.

- [ ] **Step 6: Add the controller and DI registration**

```csharp
// backend/src/API/Controllers/DashboardController.cs
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary() => Ok(await _dashboardService.GetSummaryAsync());
}
```

Find the existing `AddApplicationServices()` extension method (`grep -rn "AddApplicationServices" backend/src/API`) and add one line next to the existing `INhiemVuService` registration: `services.AddScoped<IDashboardService, DashboardService>();`

- [ ] **Step 7: Full backend regression + manual check**

Run: `dotnet build && dotnet test` then, with the API running, `curl -H "Authorization: Bearer <token>" http://localhost:5000/api/dashboard/summary` → expect a 200 JSON body with the five fields.

- [ ] **Step 8: Commit**

```bash
git add backend/src/Application/DTOs/DashboardDtos.cs backend/src/Application/Services/Interfaces/IDashboardService.cs \
        backend/src/Infrastructure/Services/DashboardService.cs backend/src/API/Controllers/DashboardController.cs \
        backend/tests/KHCN.UnitTests/Services/DashboardServiceTests.cs
git commit -m "feat: add /api/dashboard/summary endpoint"
```

(The DI registration file edit is committed as part of this same commit — `git add` the file found in Step 6 too.)

### Task 4.2: Frontend — rebuild `Dashboard` as the spec's section-banded Homepage

**Files:**
- Modify: `frontend/src/pages/Dashboard.tsx`
- Modify: `frontend/src/services/api.ts` (add `dashboardService`)
- Modify: `frontend/src/types/api.ts` (add `DashboardSummaryDto`, `UpcomingEventDto`)
- Create: `frontend/src/pages/Dashboard.test.tsx`

**Interfaces:**
- Consumes: `GET /api/dashboard/summary` (Task 4.1), `Button`/`Table`-less KPI cards (existing `card` CSS class), `useAuth().hasPermission` (Task 3.2).
- Produces: no new interface — this is a leaf page.

Per spec §7, full section order is Hero → News teaser → Quick-access tiles → Upcoming events → Policy Q&A teaser → Footer. News teaser and Policy Q&A teaser sections are added here as empty-state placeholders wired to real data in Phase 5/8 (their services don't exist until then) — the layout and section shells are final now so Phase 5/8 only swap the data source, not the page structure.

- [ ] **Step 1: Add the FE types and service call**

Add to `frontend/src/types/api.ts`:
```ts
export interface UpcomingEventDto {
  id: number
  title: string
  startAt: string
}

export interface DashboardSummaryDto {
  totalNhiemVu: number
  dangThucHien: number
  hoanThanh: number
  hoiDongCount: number
  upcomingEvents: UpcomingEventDto[]
}
```

Add to `frontend/src/services/api.ts` (near the other service objects):
```ts
export const dashboardService = {
  getSummary: () => api.get<DashboardSummaryDto>('/dashboard/summary'),
}
```
(Add `DashboardSummaryDto` to the top-of-file type import.)

- [ ] **Step 2: Write the failing page test**

```tsx
// frontend/src/pages/Dashboard.test.tsx
import { render, screen, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/context/AuthContext'
import { Dashboard } from './Dashboard'
import { dashboardService } from '@/services/api'

vi.mock('@/services/api', async () => {
  const actual = await vi.importActual<typeof import('@/services/api')>('@/services/api')
  return {
    ...actual,
    dashboardService: { getSummary: vi.fn() },
    apiClient: { get: vi.fn().mockResolvedValue({ data: [] }) },
    hoiDongService: { getAll: vi.fn().mockResolvedValue({ data: [] }) },
  }
})

function renderDashboard() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter><AuthProvider><Dashboard /></AuthProvider></MemoryRouter>
    </QueryClientProvider>
  )
}

describe('Dashboard (Homepage)', () => {
  it('renders KPI values from the summary endpoint', async () => {
    vi.mocked(dashboardService.getSummary).mockResolvedValue({
      data: { totalNhiemVu: 12, dangThucHien: 4, hoanThanh: 5, hoiDongCount: 2, upcomingEvents: [] },
    } as never)

    renderDashboard()

    await waitFor(() => expect(screen.getByText('12')).toBeInTheDocument())
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('shows an empty state for upcoming events when there are none', async () => {
    vi.mocked(dashboardService.getSummary).mockResolvedValue({
      data: { totalNhiemVu: 0, dangThucHien: 0, hoanThanh: 0, hoiDongCount: 0, upcomingEvents: [] },
    } as never)

    renderDashboard()

    await waitFor(() => expect(screen.getByText(/chưa có sự kiện/i)).toBeInTheDocument())
  })
})
```

- [ ] **Step 3: Run it to confirm it fails**

Run: `cd /Users/quanden/Downloads/Railway/khcn-system/frontend && npm run test -- Dashboard`
Expected: FAIL — current `Dashboard` computes KPIs client-side from `/nhiem-vu` and `/hoidong`, not from `/dashboard/summary`; no "chưa có sự kiện" text exists.

- [ ] **Step 4: Rewrite `Dashboard.tsx`**

```tsx
// frontend/src/pages/Dashboard.tsx
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Loader2, CheckCircle2, Users2, ArrowRight, Plus, CalendarDays } from 'lucide-react';
import { dashboardService } from '@/services/api';
import { PageHeader, EmptyState } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';

interface KpiCard {
  label: string;
  value: number;
  icon: typeof ClipboardList;
}

export function Dashboard() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const { data: summary } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => dashboardService.getSummary(),
    select: (res) => res.data,
  });

  const cards: KpiCard[] = [
    { label: 'Tổng nhiệm vụ', value: summary?.totalNhiemVu ?? 0, icon: ClipboardList },
    { label: 'Đang thực hiện', value: summary?.dangThucHien ?? 0, icon: Loader2 },
    { label: 'Đã hoàn thành', value: summary?.hoanThanh ?? 0, icon: CheckCircle2 },
    { label: 'Hội đồng khoa học', value: summary?.hoiDongCount ?? 0, icon: Users2 },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-8 py-8">
      <PageHeader title="Trang chủ" description="Tổng quan hoạt động của đơn vị" />

      {/* KPI / quick-access tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card p-5">
            <div className="flex items-center justify-between">
              <p className="text-label text-text-muted">{card.label}</p>
              <card.icon size={16} strokeWidth={2} className="text-text-muted" />
            </div>
            <p className="mt-2 text-display text-text-primary">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="text-h2 text-text-primary">Thao tác nhanh</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            onClick={() => navigate('/nhiem-vu')}
            className="flex items-center justify-between rounded border border-border px-4 py-3 text-left text-body-sm font-medium text-text-primary transition-colors hover:border-primary hover:bg-primary-light hover:text-primary"
          >
            Danh sách nhiệm vụ
            <ArrowRight size={15} />
          </button>
          {hasPermission('documents:create') && (
            <button
              onClick={() => navigate('/nhiem-vu/create')}
              className="flex items-center justify-between rounded border border-border px-4 py-3 text-left text-body-sm font-medium text-text-primary transition-colors hover:border-primary hover:bg-primary-light hover:text-primary"
            >
              Tạo nhiệm vụ mới
              <Plus size={15} />
            </button>
          )}
          <button
            onClick={() => navigate('/hoi-dong')}
            className="flex items-center justify-between rounded border border-border px-4 py-3 text-left text-body-sm font-medium text-text-primary transition-colors hover:border-primary hover:bg-primary-light hover:text-primary"
          >
            Quản lý hội đồng
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* News teaser — wired to real data in Phase 5 (Task 5.4) */}
      <div className="card p-6">
        <h2 className="text-h2 text-text-primary">Tin tức mới nhất</h2>
        <div className="mt-4">
          <EmptyState title="Chưa có tin tức" description="Mục tin tức sẽ hiển thị ở đây sau khi được triển khai." />
        </div>
      </div>

      {/* Upcoming events — wired to real data in Phase 7 (Task 7.3) */}
      <div className="card p-6">
        <h2 className="flex items-center gap-2 text-h2 text-text-primary">
          <CalendarDays size={18} /> Sự kiện sắp tới
        </h2>
        <div className="mt-4">
          {summary && summary.upcomingEvents.length === 0 ? (
            <EmptyState title="Chưa có sự kiện nào" description="Lịch công tác sắp tới sẽ hiển thị ở đây." />
          ) : (
            <ul className="space-y-2">
              {summary?.upcomingEvents.map((ev) => (
                <li key={ev.id} className="text-body-sm text-text-secondary">
                  {ev.title} — {new Date(ev.startAt).toLocaleDateString('vi-VN')}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Policy Q&A teaser — wired to real data in Phase 8 (Task 8.3) */}
      <div className="card p-6">
        <h2 className="text-h2 text-text-primary">Hỏi đáp chính sách</h2>
        <div className="mt-4">
          <EmptyState title="Chưa có câu hỏi nào" description="Mục hỏi đáp chính sách sẽ hiển thị ở đây sau khi được triển khai." />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Run tests again to confirm they pass**

Run: `npm run test -- Dashboard`
Expected: `2 passed`.

- [ ] **Step 6: Full regression + manual check**

Run: `npm run test && npm run type-check && npm run build`, then `npm run dev` and open `/dashboard` — confirm KPI numbers match `/nhiem-vu` and `/hoidong` counts and the new section shells render without layout breakage.

- [ ] **Step 7: Commit**

```bash
git add frontend/src/pages/Dashboard.tsx frontend/src/pages/Dashboard.test.tsx frontend/src/services/api.ts frontend/src/types/api.ts
git commit -m "feat: rebuild Dashboard as section-banded Homepage per design spec"
```

---

## PHASES 5–14 — new modules: shared pattern

Every module below (News, Documents, Calendar, Policy Q&A, Media, Search, User management, Roles surfacing, Department/Party cell, Approval workflow) is built with the **same six-layer pattern** proven end-to-end in Phase 3/4 (`NhiemVu` pagination, `Dashboard` summary): Entity → `OnModelCreating` mapping (+ new `database/migrations/NNN_*.sql`) → DTOs → Service interface + implementation → `[Authorize(Roles=...)]` controller → FE type + service + page using `Table`/`Pagination`/`Modal`/`Button` from Phase 2. Each module phase below states the two tasks (Backend, Frontend) at full concrete detail (real entity fields from spec §28, real endpoint signatures from spec §27, real test code) but with steps grouped per-layer rather than one checkbox per file, since the layer sequence itself was already drilled step-by-step in Phase 3–4.

## PHASE 5 — News

### Task 5.1: Backend — Article + ArticleCategory + approval workflow

**Files:**
- Create: `backend/src/Domain/Entities/Article.cs`, `backend/src/Domain/Entities/ArticleCategory.cs`
- Modify: `backend/src/Infrastructure/Data/KhcnDbContext.cs` (add `DbSet<Article>`, `DbSet<ArticleCategory>`, `OnModelCreating` mapping)
- Create: `database/migrations/001_add_news.sql`
- Create: `backend/src/Application/DTOs/ArticleDtos.cs`
- Create: `backend/src/Application/Services/Interfaces/IArticleService.cs`, `backend/src/Infrastructure/Services/ArticleService.cs`
- Create: `backend/src/API/Controllers/ArticleController.cs`, `backend/src/API/Controllers/ArticleCategoryController.cs`
- Modify: DI registration file (same one touched in Task 4.1 Step 6)
- Create: `backend/tests/KHCN.UnitTests/Services/ArticleServiceTests.cs`

**Interfaces:**
- Consumes: `PagedResult<T>` (Phase 3), `ApiException` (Phase 1) for `409 INVALID_STATE_TRANSITION` on bad workflow moves.
- Produces: `ArticleSummaryDto { long Id, string Title, string Summary, string CategoryName, string Status, DateTime? PublishedAt }`, `ArticleDetailDto` (adds `string Content, long AuthorId, string AuthorName, string? RejectReason`), `ArticleCreateRequest { string Title, long CategoryId, string Summary, string Content }`. Endpoints exactly per spec §27.3: `GET/POST /api/articles`, `GET/PUT/DELETE /api/articles/{id}`, `POST /api/articles/{id}/submit`, `POST /api/articles/{id}/approve`, `POST /api/articles/{id}/reject`, `GET/POST/PUT/DELETE /api/article-categories`.

- [ ] **Step 1: Entity + migration**

```csharp
// backend/src/Domain/Entities/ArticleCategory.cs
namespace KHCN.Domain.Entities;

public class ArticleCategory : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public ICollection<Article> Articles { get; set; } = new List<Article>();
}
```

```csharp
// backend/src/Domain/Entities/Article.cs
namespace KHCN.Domain.Entities;

public class Article : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public long CategoryId { get; set; }
    public long AuthorId { get; set; }
    public string Status { get; set; } = "DRAFT"; // DRAFT | SUBMITTED | PUBLISHED | REJECTED
    public DateTime? PublishedAt { get; set; }
    public string? RejectReason { get; set; }

    public ArticleCategory? Category { get; set; }
    public User? Author { get; set; }
}
```

```sql
-- database/migrations/001_add_news.sql
CREATE TABLE article_category (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by BIGINT NULL,
  updated_at DATETIME NULL,
  updated_by BIGINT NULL,
  is_deleted TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY uq_article_category_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE article (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(300) NOT NULL,
  summary VARCHAR(500) NOT NULL,
  content LONGTEXT NOT NULL,
  category_id BIGINT NOT NULL,
  author_id BIGINT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  published_at DATETIME NULL,
  reject_reason VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by BIGINT NULL,
  updated_at DATETIME NULL,
  updated_by BIGINT NULL,
  is_deleted TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_article_category FOREIGN KEY (category_id) REFERENCES article_category(id) ON DELETE RESTRICT,
  CONSTRAINT fk_article_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_article_status (status),
  INDEX idx_article_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

Add to `KhcnDbContext.cs`: `public DbSet<Article> Article => Set<Article>();` / `public DbSet<ArticleCategory> ArticleCategory => Set<ArticleCategory>();`, and in `OnModelCreating`: `modelBuilder.Entity<Article>().ToTable("article");` / `modelBuilder.Entity<ArticleCategory>().ToTable("article_category");` (matching the existing inline-mapping convention already used for `ChuatGiaoKetQua` etc. — no `IEntityTypeConfiguration` classes in this codebase).

- [ ] **Step 2: Write the failing workflow test**

```csharp
// backend/tests/KHCN.UnitTests/Services/ArticleServiceTests.cs
using Microsoft.EntityFrameworkCore;
using KHCN.Application.Common;
using KHCN.Application.DTOs;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class ArticleServiceTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    [Fact]
    public async Task Submit_Then_Approve_MovesThroughStates()
    {
        var db = NewDb();
        db.ArticleCategory.Add(new ArticleCategory { Id = 1, Name = "Thông báo", Slug = "thong-bao" });
        db.Article.Add(new Article { Id = 1, Title = "T", Summary = "S", Content = "C", CategoryId = 1, AuthorId = 1, Status = "DRAFT" });
        db.SaveChanges();
        var service = new ArticleService(db);

        await service.SubmitAsync(1, authorId: 1);
        var afterSubmit = await service.GetByIdAsync(1);
        Assert.Equal("SUBMITTED", afterSubmit!.Status);

        await service.ApproveAsync(1);
        var afterApprove = await service.GetByIdAsync(1);
        Assert.Equal("PUBLISHED", afterApprove!.Status);
        Assert.NotNull(afterApprove.PublishedAt);
    }

    [Fact]
    public async Task Approve_WhenNotSubmitted_Throws409()
    {
        var db = NewDb();
        db.ArticleCategory.Add(new ArticleCategory { Id = 1, Name = "Thông báo", Slug = "thong-bao" });
        db.Article.Add(new Article { Id = 1, Title = "T", Summary = "S", Content = "C", CategoryId = 1, AuthorId = 1, Status = "DRAFT" });
        db.SaveChanges();
        var service = new ArticleService(db);

        var ex = await Assert.ThrowsAsync<ApiException>(() => service.ApproveAsync(1));
        Assert.Equal(409, ex.StatusCode);
        Assert.Equal("INVALID_STATE_TRANSITION", ex.Code);
    }
}
```

- [ ] **Step 3: Confirm it fails** — `dotnet test backend/tests/KHCN.UnitTests --filter ArticleServiceTests` → FAIL (types don't exist).

- [ ] **Step 4: Implement DTOs, service interface/impl, controllers**

```csharp
// backend/src/Application/DTOs/ArticleDtos.cs
namespace KHCN.Application.DTOs;

public class ArticleSummaryDto
{
    public long Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime? PublishedAt { get; set; }
}

public class ArticleDetailDto : ArticleSummaryDto
{
    public string Content { get; set; } = string.Empty;
    public long AuthorId { get; set; }
    public string AuthorName { get; set; } = string.Empty;
    public string? RejectReason { get; set; }
}

public class ArticleCreateRequest
{
    public string Title { get; set; } = string.Empty;
    public long CategoryId { get; set; }
    public string Summary { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
}

public class ArticleRejectRequest
{
    public string Reason { get; set; } = string.Empty;
}

public class ArticleCategoryDto
{
    public long Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
}
```

```csharp
// backend/src/Application/Services/Interfaces/IArticleService.cs
using KHCN.Application.Common;
using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IArticleService
{
    Task<PagedResult<ArticleSummaryDto>> GetAllAsync(long? categoryId, string? status, string? q, int page, int pageSize, bool includeUnpublished, long? currentUserId);
    Task<ArticleDetailDto?> GetByIdAsync(long id);
    Task<ArticleDetailDto> CreateAsync(ArticleCreateRequest request, long authorId);
    Task<bool> UpdateAsync(long id, ArticleCreateRequest request, long currentUserId);
    Task SubmitAsync(long id, long authorId);
    Task ApproveAsync(long id);
    Task RejectAsync(long id, string reason);
    Task<bool> DeleteAsync(long id, long currentUserId, bool isAdmin);
}
```

Implementation (`backend/src/Infrastructure/Services/ArticleService.cs`) follows `NhiemVuService`'s query-filter-project shape for `GetAllAsync`/`GetByIdAsync`/`CreateAsync`, and for the three workflow methods:
```csharp
public async Task SubmitAsync(long id, long authorId)
{
    var article = await _db.Article.FirstOrDefaultAsync(a => a.Id == id)
        ?? throw new ApiException("NOT_FOUND", "Không tìm thấy tin tức.", 404);
    if (article.Status is not ("DRAFT" or "REJECTED"))
        throw new ApiException("INVALID_STATE_TRANSITION", "Chỉ có thể gửi duyệt từ trạng thái Nháp hoặc Bị từ chối.", 409);
    article.Status = "SUBMITTED";
    await _db.SaveChangesAsync();
}

public async Task ApproveAsync(long id)
{
    var article = await _db.Article.FirstOrDefaultAsync(a => a.Id == id)
        ?? throw new ApiException("NOT_FOUND", "Không tìm thấy tin tức.", 404);
    if (article.Status != "SUBMITTED")
        throw new ApiException("INVALID_STATE_TRANSITION", "Chỉ có thể duyệt tin đang chờ duyệt.", 409);
    article.Status = "PUBLISHED";
    article.PublishedAt = DateTime.UtcNow;
    await _db.SaveChangesAsync();
}

public async Task RejectAsync(long id, string reason)
{
    var article = await _db.Article.FirstOrDefaultAsync(a => a.Id == id)
        ?? throw new ApiException("NOT_FOUND", "Không tìm thấy tin tức.", 404);
    if (article.Status != "SUBMITTED")
        throw new ApiException("INVALID_STATE_TRANSITION", "Chỉ có thể từ chối tin đang chờ duyệt.", 409);
    article.Status = "REJECTED";
    article.RejectReason = reason;
    await _db.SaveChangesAsync();
}
```

Controller (`ArticleController.cs`) mirrors `BaoCaoController`'s shape with routes/roles from spec §27.3: class-level `[Authorize]`, `[Authorize(Roles = "STAFF,MANAGER,ADMIN")]` on `Create`/`Update`/`Submit`, `[Authorize(Roles = "REVIEWER,MANAGER,ADMIN")]` on `Approve`/`Reject`. `GetAll` passes `includeUnpublished: User.IsInRole("STAFF") || User.IsInRole("REVIEWER") || User.IsInRole("MANAGER") || User.IsInRole("ADMIN")` and `currentUserId` from `User.FindFirst(ClaimTypes.NameIdentifier)` so authors see their own Draft/Submitted/Rejected articles per spec §27.3's `GET /api/news` auth note. `ArticleCategoryController.cs` is plain CRUD, `[Authorize(Roles = "ADMIN")]` on write actions, GET open to all authenticated.

- [ ] **Step 5: Register DI, run full test suite**

Add `services.AddScoped<IArticleService, ArticleService>();` to the same extension method. Run: `dotnet build && dotnet test` → all green including the two new `ArticleServiceTests`.

- [ ] **Step 6: Apply the migration to a local dev database and verify**

Run: `mysql -uroot -p khcn_system < database/migrations/001_add_news.sql`
Expected: no errors; `DESCRIBE article;` shows the columns above.

- [ ] **Step 7: Commit**

```bash
git add backend/src/Domain/Entities/Article.cs backend/src/Domain/Entities/ArticleCategory.cs \
        backend/src/Infrastructure/Data/KhcnDbContext.cs database/migrations/001_add_news.sql \
        backend/src/Application/DTOs/ArticleDtos.cs backend/src/Application/Services/Interfaces/IArticleService.cs \
        backend/src/Infrastructure/Services/ArticleService.cs backend/src/API/Controllers/ArticleController.cs \
        backend/src/API/Controllers/ArticleCategoryController.cs backend/tests/KHCN.UnitTests/Services/ArticleServiceTests.cs
git commit -m "feat: News module backend — Article/ArticleCategory entities, workflow, API"
```

### Task 5.2: Frontend — News list/detail/create pages + Homepage teaser wiring

**Files:**
- Modify: `frontend/src/types/api.ts`, `frontend/src/services/api.ts`
- Create: `frontend/src/pages/News/ListPage.tsx`, `frontend/src/pages/News/DetailPage.tsx`, `frontend/src/pages/News/CreatePage.tsx`
- Create: `frontend/src/pages/News/ListPage.test.tsx`
- Modify: `frontend/src/App.tsx` (routes), `frontend/src/components/Layout.tsx` (nav item), `frontend/src/pages/Dashboard.tsx` (swap the News placeholder for real data)

**Interfaces:**
- Consumes: `Table`, `Pagination`, `Button`, `Breadcrumb`, `StatusBadge` (Phase 2), `RoleRoute`/`hasPermission` (Phase 3), `articleService` (this task) matching backend routes from Task 5.1.

- [ ] **Step 1: Types + service**

Add to `types/api.ts`: `ArticleSummaryDto`, `ArticleDetailDto`, `ArticleCreateRequest` (identical field names/casing to the C# DTOs, camelCased per the API's default JSON serialization).

```ts
export const articleService = {
  getAll: (params: { categoryId?: number; status?: string; q?: string; page?: number; pageSize?: number }) =>
    api.get<PagedResult<ArticleSummaryDto>>('/articles', { params }),
  getById: (id: number) => api.get<ArticleDetailDto>(`/articles/${id}`),
  create: (data: ArticleCreateRequest) => api.post<ArticleDetailDto>('/articles', data),
  update: (id: number, data: ArticleCreateRequest) => api.put(`/articles/${id}`, data),
  submit: (id: number) => api.post(`/articles/${id}/submit`),
  approve: (id: number) => api.post(`/articles/${id}/approve`),
  reject: (id: number, reason: string) => api.post(`/articles/${id}/reject`, { reason }),
  delete: (id: number) => api.delete(`/articles/${id}`),
  getCategories: () => api.get<ArticleCategoryDto[]>('/article-categories'),
}
```

- [ ] **Step 2: `ListPage.tsx`** — same shape as `NhiemVu/ListPage.tsx` post-Task-3.5 (year/status filter card → `Table` with `columns: [title, category, status badge, publishedAt]` → `Pagination`), plus a category-filter sidebar per spec §8. Write the failing test first:

```tsx
// frontend/src/pages/News/ListPage.test.tsx
import { render, screen, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/context/AuthContext'
import { NewsListPage } from './ListPage'
import { articleService } from '@/services/api'

vi.mock('@/services/api', async () => {
  const actual = await vi.importActual<typeof import('@/services/api')>('@/services/api')
  return { ...actual, articleService: { getAll: vi.fn(), getCategories: vi.fn() } }
})

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter><AuthProvider><NewsListPage /></AuthProvider></MemoryRouter>
    </QueryClientProvider>
  )
}

describe('NewsListPage', () => {
  it('renders published article titles', async () => {
    vi.mocked(articleService.getCategories).mockResolvedValue({ data: [] } as never)
    vi.mocked(articleService.getAll).mockResolvedValue({
      data: { items: [{ id: 1, title: 'Thông báo A', summary: 'S', categoryName: 'Chung', status: 'PUBLISHED', publishedAt: '2026-08-01' }], totalCount: 1, page: 1, pageSize: 20 },
    } as never)

    renderPage()

    await waitFor(() => expect(screen.getByText('Thông báo A')).toBeInTheDocument())
  })
})
```

Run `npm run test -- News/ListPage` → FAIL, then implement `ListPage.tsx` following the `NhiemVuListPage` pattern (filters card + `Table` + `Pagination`, sidebar category list from `getCategories()`), re-run to confirm `1 passed`.

- [ ] **Step 3: `DetailPage.tsx` and `CreatePage.tsx`**

`DetailPage.tsx`: `Breadcrumb` (Trang chủ → Tin tức → title) → title/status/date header → content (`dangerouslySetInnerHTML`-free plain text render, since no rich-text editor is in scope for this plan — content is stored/displayed as plain text) → role-gated `Button`s for Submit/Approve/Reject (using `hasPermission('news:approve')` etc., matching the pattern established in `Dashboard.tsx`'s quick-actions gating).

`CreatePage.tsx`: React Hook Form with `title`, `categoryId` (select, populated from `getCategories()`), `summary`, `content` fields using the `.input`/`.label` CSS classes already established (no new form-field primitives required for a 4-field form — reuse the same inline pattern as `NhiemVu/CreatePage.tsx`, which was not modified by this plan and remains the reference for the existing form style).

- [ ] **Step 4: Routes + nav + Homepage teaser**

`App.tsx`: add `/news`, `/news/create`, `/news/:id` routes wrapped in `PrivateRoute` (no `permission` needed for the list — visible to all authenticated users per spec §8; `CreatePage` route itself stays reachable but the page's Submit button is hidden without `news:create`, consistent with how `NhiemVu/create` already behaves today).

`Layout.tsx`: add `{ label: 'Tin tức', path: '/news', icon: Newspaper }` to a new nav group `{ heading: 'Truyền thông', items: [...] }`.

`Dashboard.tsx`: replace the News-teaser `EmptyState` block (added in Task 4.2) with a `useQuery(['news-teaser'], () => articleService.getAll({ status: 'PUBLISHED', page: 1, pageSize: 4 }))` and render up to 4 title+date rows, falling back to the existing `EmptyState` when `items.length === 0`.

- [ ] **Step 5: Full regression**

Run: `npm run test && npm run type-check && npm run build`. Manually verify: STAFF-role user can create+submit an article, REVIEWER-role user sees it in a "pending" filter and can approve it, it then appears on `/news` (published) and in the Homepage teaser.

- [ ] **Step 6: Commit**

```bash
git add frontend/src/types/api.ts frontend/src/services/api.ts frontend/src/pages/News \
        frontend/src/App.tsx frontend/src/components/Layout.tsx frontend/src/pages/Dashboard.tsx
git commit -m "feat: News module frontend — list/detail/create pages, nav, homepage teaser"
```

---

## PHASE 6 — Documents

### Task 6.1: Backend — extend `VanBan` with workflow fields, expose the API

**Files:**
- Modify: `backend/src/Domain/Entities/VanBan.cs` (add `Status`, `ApprovedBy`, `ApprovedAt`, `RejectReason` — additive, nullable/defaulted, per Global Constraints)
- Create: `database/migrations/002_add_document_workflow.sql`
- Create: `backend/src/Application/DTOs/DocumentDtos.cs`
- Create: `backend/src/Application/Services/Interfaces/IDocumentService.cs`, `backend/src/Infrastructure/Services/DocumentService.cs`
- Create: `backend/src/API/Controllers/DocumentController.cs`
- Modify: DI registration file
- Create: `backend/tests/KHCN.UnitTests/Services/DocumentServiceTests.cs`

**Interfaces:** Same workflow shape as `Article` (Task 5.1) — `Submit`/`Approve`/`Reject` throwing `ApiException("INVALID_STATE_TRANSITION", ..., 409)` on bad transitions. Endpoints exactly per spec §27.4: `GET/POST /api/documents`, `GET/PUT /api/documents/{id}`, `POST /api/documents/{id}/submit|approve|reject`, `POST /api/documents/{id}/attachments`, `DELETE /api/documents/{id}/attachments/{attachmentId}`. Business fields (`Nam`, `SoHieuVanBan`, `TrichYeuVanBan`, `NguoiKy`, `NgayBanHanh`) are untouched — read the existing `VanBan.cs` and `VanBanDinhKem` entity before writing the migration so the new `ALTER TABLE` matches real current column names exactly.

- [ ] **Step 1: Read the existing entity/table first**

Run: `grep -n "public" backend/src/Domain/Entities/VanBan.cs` and `grep -n "van_ban" database/database.sql` to get exact current column names before writing the `ALTER TABLE` — do not guess them.

- [ ] **Step 2: Add the workflow columns**

```sql
-- database/migrations/002_add_document_workflow.sql
ALTER TABLE van_ban
  ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'DRAFT' AFTER ngay_ban_hanh,
  ADD COLUMN approved_by BIGINT NULL AFTER status,
  ADD COLUMN approved_at DATETIME NULL AFTER approved_by,
  ADD COLUMN reject_reason VARCHAR(500) NULL AFTER approved_at,
  ADD CONSTRAINT fk_van_ban_approved_by FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL,
  ADD INDEX idx_van_ban_status (status);

-- BC-5: the DEFAULT above only governs rows inserted AFTER this migration runs.
-- Every document that already exists was implicitly "final" under the old no-workflow
-- model — backfill them to APPROVED so they don't silently vanish from any
-- "approved documents" view built in Phase 6. Do not skip this statement.
UPDATE van_ban SET status = 'APPROVED', approved_at = created_at WHERE is_deleted = 0;
```
(Adjust the exact `AFTER <column>` anchor and FK/index names to whatever Step 1 revealed as the real trailing column of `van_ban` — the four new columns and their types/defaults are fixed by this plan, their exact placement/anchor syntax is not. The backfill `UPDATE` statement's target value (`APPROVED`) and condition are fixed — this is the BC-5 fix from the Breaking Changes register, not optional cleanup.)

Add the four matching properties to `VanBan.cs`: `public string Status { get; set; } = "DRAFT";`, `public long? ApprovedBy { get; set; }`, `public DateTime? ApprovedAt { get; set; }`, `public string? RejectReason { get; set; }`.

- [ ] **Step 3: Write the failing workflow test** (same two-test shape as `ArticleServiceTests` — submit-then-approve happy path, approve-when-not-submitted throws 409). Confirm it fails, then implement `DocumentService` with `SubmitAsync`/`ApproveAsync`/`RejectAsync` following the exact pattern from Task 5.1 Step 4 (same status strings `DRAFT`/`SUBMITTED`/`APPROVED`/`REJECTED`, `ApprovedAt = DateTime.UtcNow` set in `ApproveAsync`).

- [ ] **Step 4: `DocumentDtos.cs`, `DocumentController.cs`**, roles per spec §27.4: `Create`/`Update`/`Submit` → `STAFF,MANAGER,ADMIN`; `Approve`/`Reject` → `REVIEWER,MANAGER,ADMIN`. Attachment endpoints (`POST/DELETE .../attachments`) delegate to the existing `IFileAttachmentService` used by `FileUploadController` (Phase 1 audit found this already well-synced — reuse it rather than building a second upload pipeline) scoped to `entityType: "VanBan"`.

- [ ] **Step 5: Register DI, run full test suite, apply migration to local DB, then verify the BC-5 backfill specifically**

Run: `mysql -uroot -p khcn_system -e "SELECT status, COUNT(*) FROM van_ban GROUP BY status;"` → every pre-existing row must show `APPROVED`, not `DRAFT`. Then `curl` to confirm a newly-created document defaults to `DRAFT` as expected.

- [ ] **Step 6: Commit**

```bash
git add backend/src/Domain/Entities/VanBan.cs database/migrations/002_add_document_workflow.sql \
        backend/src/Application/DTOs/DocumentDtos.cs backend/src/Application/Services/Interfaces/IDocumentService.cs \
        backend/src/Infrastructure/Services/DocumentService.cs backend/src/API/Controllers/DocumentController.cs \
        backend/tests/KHCN.UnitTests/Services/DocumentServiceTests.cs
git commit -m "feat: Documents module backend — VanBan workflow fields, API"
```

### Task 6.2: Frontend — Documents list/detail/create pages

**Files:**
- Modify: `frontend/src/types/api.ts`, `frontend/src/services/api.ts`
- Create: `frontend/src/pages/Documents/ListPage.tsx`, `frontend/src/pages/Documents/DetailPage.tsx`, `frontend/src/pages/Documents/CreatePage.tsx`
- Create: `frontend/src/pages/Documents/ListPage.test.tsx`
- Modify: `frontend/src/App.tsx`, `frontend/src/components/Layout.tsx`

Same task shape as Task 5.2: types/service mirroring `DocumentController`'s routes, a `Table`-based list page (columns: Số hiệu, Trích yếu, Người ký, Ngày ban hành, status `StatusBadge`) with year/status sidebar filter, a detail page with a `StatusTimeline`-less (audit log reused instead, see Phase 14) approval action bar, a create form with exactly the 5 business fields plus a multi-file `FileField` reusing the existing `fileService.upload` pattern from `FileAttachments.tsx` (already present in the codebase — read it before writing this page and reuse its upload/list/download/delete calls rather than re-implementing them).

- [ ] **Step 1: Write the failing `ListPage` test** (same shape as Task 5.2 Step 2, asserting a document's `soHieuVanBan` renders).
- [ ] **Step 2: Implement types/service/pages**, confirm the test passes.
- [ ] **Step 3: Add routes (`/documents`, `/documents/create`, `/documents/:id`) and a `Văn bản` nav item** under the existing `Quản lý nhiệm vụ` or a new group, consistent with Task 5.2 Step 4.
- [ ] **Step 4: Full regression** (`npm run test && npm run type-check && npm run build`) + manual create→submit→approve walkthrough.
- [ ] **Step 5: Commit**

```bash
git add frontend/src/types/api.ts frontend/src/services/api.ts frontend/src/pages/Documents frontend/src/App.tsx frontend/src/components/Layout.tsx
git commit -m "feat: Documents module frontend — list/detail/create pages"
```

---

## PHASE 7 — Calendar

### Task 7.1: Backend — `CalendarEvent`

**Files:** `backend/src/Domain/Entities/CalendarEvent.cs`, `database/migrations/003_add_calendar.sql`, `backend/src/Application/DTOs/CalendarEventDtos.cs`, `backend/src/Application/Services/Interfaces/ICalendarEventService.cs` + impl, `backend/src/API/Controllers/CalendarController.cs`, DI registration, `backend/tests/KHCN.UnitTests/Services/CalendarEventServiceTests.cs`.

Entity fields exactly per spec §28: `Title, Description?, StartAt, EndAt, IsAllDay, Location?, DepartmentId? (FK → phong_ban), CreatedBy (FK → users)`. Endpoints per spec §27.5: `GET /api/calendar/events?from&to&departmentId`, `GET/{id}`, `POST/PUT/DELETE` all `MANAGER,ADMIN` except GET (all authenticated). Not paginated (bounded by date range) — returns a plain array, not `PagedResult<T>`.

- [ ] **Step 1:** Entity + migration (`calendar_event` table, FK to `phong_ban(id)` nullable `ON DELETE SET NULL`, FK to `users(id)` `ON DELETE RESTRICT`, index on `(start_at, end_at)`).
- [ ] **Step 2:** Write the failing test `GetEventsAsync_FiltersByDateRange` (seed 3 events across different date ranges, assert only in-range ones return) — confirm it fails, implement `CalendarEventService.GetEventsAsync(DateTime from, DateTime to, long? departmentId)` filtering with `e.StartAt < to && e.EndAt > from`, confirm it passes. Also test `CreateAsync_RejectsEndBeforeStart` throwing `ApiException("BAD_REQUEST", ..., 400)`.
- [ ] **Step 3:** Controller + DI registration, `dotnet build && dotnet test`, apply migration, `curl` verify.
- [ ] **Step 4: Commit**

```bash
git add backend/src/Domain/Entities/CalendarEvent.cs database/migrations/003_add_calendar.sql \
        backend/src/Application/DTOs/CalendarEventDtos.cs backend/src/Application/Services/Interfaces/ICalendarEventService.cs \
        backend/src/Infrastructure/Services/CalendarEventService.cs backend/src/API/Controllers/CalendarController.cs \
        backend/tests/KHCN.UnitTests/Services/CalendarEventServiceTests.cs
git commit -m "feat: Calendar module backend — CalendarEvent entity, date-range API"
```

### Task 7.2: Frontend — Calendar month view

**Files:** `frontend/src/types/api.ts`, `frontend/src/services/api.ts`, `frontend/src/pages/Calendar/CalendarPage.tsx`, `frontend/src/pages/Calendar/CalendarPage.test.tsx`, `frontend/src/pages/Calendar/EventFormModal.tsx` (uses the `Modal` primitive from Phase 2), `frontend/src/App.tsx`, `frontend/src/components/Layout.tsx`.

Month-grid view built with plain CSS grid (7 columns) — no calendar library added, since the view is a bounded month grid, not a full scheduling UI (YAGNI: a dependency like `react-big-calendar` is unnecessary for "show events in a month grid, click to see detail"). List-view toggle (spec §11) implemented as a `Tabs` (Phase 2) switching between the grid and a flat `Table` of the same event data.

- [ ] **Step 1:** Write the failing test asserting an event fetched for the visible month renders its title on the correct day cell.
- [ ] **Step 2:** Implement `calendarService.getEvents(from, to, departmentId?)`, the month-grid component (computes the 6×7 day matrix for the active month, places events by `startAt` date), `EventFormModal` (MANAGER/ADMIN only, gated by `hasPermission('calendar:manage')`) for create/edit.
- [ ] **Step 3:** Add `/calendar` route + `Lịch công tác` nav item; wire `Dashboard.tsx`'s "Sự kiện sắp tới" section (Task 4.2) to call `calendarService.getEvents(today, today+30d)` instead of relying solely on the (now-permanently-empty) `dashboardService.getSummary().upcomingEvents` field, OR extend `DashboardService.GetSummaryAsync` (backend, small follow-up in this same task) to query `CalendarEvent` now that it exists — do the latter, since Task 4.1 explicitly deferred that field for this reason: modify `DashboardService.cs` to populate `UpcomingEvents` from `_db.CalendarEvent.Where(e => e.StartAt >= DateTime.UtcNow).OrderBy(e => e.StartAt).Take(5)`.
- [ ] **Step 4:** Full regression, manual walkthrough (create event as MANAGER, confirm it appears on Dashboard and Calendar).
- [ ] **Step 5: Commit**

```bash
git add frontend/src/types/api.ts frontend/src/services/api.ts frontend/src/pages/Calendar \
        frontend/src/App.tsx frontend/src/components/Layout.tsx backend/src/Infrastructure/Services/DashboardService.cs \
        backend/tests/KHCN.UnitTests/Services/DashboardServiceTests.cs
git commit -m "feat: Calendar module frontend — month view, dashboard upcoming-events wiring"
```

---

## PHASE 8 — Policy questions

### Task 8.1: Backend — `PolicyQuestion` + `PolicyAnswer`

**Files:** `backend/src/Domain/Entities/PolicyQuestion.cs`, `backend/src/Domain/Entities/PolicyAnswer.cs`, `database/migrations/004_add_policy_qa.sql`, DTOs/service/controller/tests following the exact Task 5.1 pattern.

Fields per spec §28: `PolicyQuestion { Title, Content, AskedBy (FK users), Status (Open/Answered) }`, `PolicyAnswer { QuestionId (FK), Content, AnsweredBy (FK users) }` 1-N. Endpoints per spec §27.6: `GET/POST /api/policy-questions`, `GET/{id}`, `POST/{id}/answers` (`STAFF,REVIEWER,MANAGER,ADMIN`), `DELETE/{id}` (author-if-no-answers-yet, or ADMIN — enforced in the service, not just `[Authorize]`, since "author OR admin" isn't expressible as a static role attribute: throw `ApiException("FORBIDDEN", ..., 403)` from the service when `currentUserId != question.AskedBy && !isAdmin`).

- [ ] **Step 1:** Entities + migration (`policy_question`, `policy_answer` tables, FK `policy_answer.question_id → policy_question.id ON DELETE CASCADE` since answers have no meaning without their question).
- [ ] **Step 2:** Failing test `AddAnswer_SetsQuestionStatusToAnswered` — seed an Open question, call `AddAnswerAsync`, assert `question.Status == "Answered"`. Confirm fail, implement, confirm pass. Second test: `Delete_ByNonAuthorNonAdmin_Throws403`.
- [ ] **Step 3:** Controller + DI + migration apply + `curl` verify.
- [ ] **Step 4: Commit**

```bash
git add backend/src/Domain/Entities/PolicyQuestion.cs backend/src/Domain/Entities/PolicyAnswer.cs \
        database/migrations/004_add_policy_qa.sql backend/src/Application/DTOs/PolicyQuestionDtos.cs \
        backend/src/Application/Services/Interfaces/IPolicyQuestionService.cs backend/src/Infrastructure/Services/PolicyQuestionService.cs \
        backend/src/API/Controllers/PolicyQuestionController.cs backend/tests/KHCN.UnitTests/Services/PolicyQuestionServiceTests.cs
git commit -m "feat: Policy Q&A module backend — question/answer entities, API"
```

### Task 8.2: Frontend — Policy Q&A list/detail + Homepage teaser wiring

Same shape as Task 5.2: `policyQuestionService`, `ListPage.tsx` (Tabs: "Chờ trả lời" / "Đã trả lời"), `DetailPage.tsx` (question + chronological answer thread + `Button` to post an answer gated by `hasPermission('policy-questions:answer')`), any authenticated user can post a question via a simple 2-field form (title, content) reachable from the list page header. Swap the Dashboard's Policy Q&A `EmptyState` placeholder (Task 4.2) for the 3 most recent answered questions.

- [ ] **Step 1:** Failing `ListPage` test (renders a question title). — [ ] **Step 2:** Implement types/service/pages, pass. — [ ] **Step 3:** Routes + nav item (`Hỏi đáp chính sách`) + Dashboard teaser wiring. — [ ] **Step 4:** Full regression + manual walkthrough. — [ ] **Step 5: Commit**

```bash
git add frontend/src/types/api.ts frontend/src/services/api.ts frontend/src/pages/PolicyQuestions \
        frontend/src/App.tsx frontend/src/components/Layout.tsx frontend/src/pages/Dashboard.tsx
git commit -m "feat: Policy Q&A module frontend — list/detail pages, homepage teaser"
```

---

## PHASE 9 — Media

### Task 9.1: Backend — `MediaAlbum` + `MediaItem`

**Files:** `backend/src/Domain/Entities/MediaAlbum.cs`, `backend/src/Domain/Entities/MediaItem.cs`, `database/migrations/005_add_media.sql`, DTOs/service/controller/tests.

Per spec §28/§29 A7, `MediaItem` is distinct from the existing `TaiLieuDinhKem` file-attachment table (that one stays scoped to task/report attachments). Fields: `MediaAlbum { Name, Description?, CoverMediaId? }`, `MediaItem { AlbumId? (nullable — standalone article-only uploads allowed), FilePath, ContentType, FileSize, Caption?, UploadedBy }`. File storage reuses the existing `IFileAttachmentService`/`Storage:Path` mechanism from `FileUploadController` (read `FileAttachmentDtos.cs` and `FileUploadController.cs` again before implementing — do not build a second storage abstraction). Endpoints per spec §27.7.

- [ ] **Step 1:** Entities + migration (`media_album`, `media_item` tables; `media_item.album_id` nullable FK `ON DELETE SET NULL`).
- [ ] **Step 2:** Failing test `UploadItems_AttachesToAlbumAndSetsUploader` — confirm fail, implement `MediaService.UploadItemsAsync(long? albumId, IFormFile[] files, string[]? captions, long uploaderId, string storageRoot)` delegating actual byte storage to the existing `IFileAttachmentService`'s stream-save helper (extract that helper to a shared method if it's currently private-only inside `FileAttachmentService` — read that file first to confirm), confirm pass.
- [ ] **Step 3:** Controller (`STAFF,MANAGER,ADMIN` for album create + item upload, all authenticated for GET, uploader-or-ADMIN for delete) + DI + migration apply + curl verify.
- [ ] **Step 4: Commit**

```bash
git add backend/src/Domain/Entities/MediaAlbum.cs backend/src/Domain/Entities/MediaItem.cs \
        database/migrations/005_add_media.sql backend/src/Application/DTOs/MediaDtos.cs \
        backend/src/Application/Services/Interfaces/IMediaService.cs backend/src/Infrastructure/Services/MediaService.cs \
        backend/src/API/Controllers/MediaController.cs backend/tests/KHCN.UnitTests/Services/MediaServiceTests.cs
git commit -m "feat: Media module backend — album/item entities, upload API"
```

### Task 9.2: Frontend — Media gallery + article cover-image picker

`MediaGalleryPage.tsx` (album grid → album detail with lightbox — a minimal custom lightbox component, no new dependency: a `Modal` (Phase 2) showing the full-size `<img>`/`<video>` with prev/next buttons over the album's item array), `AlbumUploadModal.tsx` (multi-file input + captions, reuses `Modal`). Also modify `frontend/src/pages/News/CreatePage.tsx` (Task 5.2) to add an optional "Chọn ảnh bìa" button opening a read-only media picker (`Modal` listing `MediaItem`s, selecting one sets `coverMediaId` on the article create/update request — this closes the spec §13 "Media can be referenced from a News article as cover" requirement without duplicating the file).

- [ ] **Step 1:** Failing test for the gallery grid rendering album names/cover thumbnails. — [ ] **Step 2:** Implement, pass. — [ ] **Step 3:** Route + nav item (`Thư viện`) + the News cover-picker wiring described above (small `ArticleCreateRequest.coverMediaId?: number` addition to the FE type and the already-existing backend `Article.CoverMediaId`-shaped field — note: Task 5.1's `Article` entity did **not** include `CoverMediaId` since Media didn't exist yet; add it now as a backend follow-up: `ALTER TABLE article ADD COLUMN cover_media_id BIGINT NULL, ADD CONSTRAINT fk_article_cover_media FOREIGN KEY (cover_media_id) REFERENCES media_item(id) ON DELETE SET NULL;` in a new `database/migrations/006_add_article_cover_media.sql`, plus the matching `Article.CoverMediaId` property and DTO field). — [ ] **Step 4:** Full regression both frontend and backend. — [ ] **Step 5: Commit**

```bash
git add frontend/src/pages/Media frontend/src/pages/News/CreatePage.tsx frontend/src/types/api.ts frontend/src/services/api.ts \
        frontend/src/App.tsx frontend/src/components/Layout.tsx \
        backend/src/Domain/Entities/Article.cs backend/src/Application/DTOs/ArticleDtos.cs \
        database/migrations/006_add_article_cover_media.sql
git commit -m "feat: Media module frontend — gallery, lightbox, article cover-image picker"
```

---

## PHASE 10 — Search

### Task 10.1: Backend — global search endpoint

**Files:** `backend/src/Application/DTOs/SearchDtos.cs`, `backend/src/Application/Services/Interfaces/ISearchService.cs` + impl, `backend/src/API/Controllers/SearchController.cs`, DI, `backend/tests/KHCN.UnitTests/Services/SearchServiceTests.cs`.

Per spec §27.8: `GET /api/search?q=&modules[]=` → `{ news: ArticleSummaryDto[], documents: DocumentSummaryDto[], tasks: NhiemVuListDto[], policyQuestions: PolicyQuestionSummaryDto[] }`, top 5 per module + `totalCount` per module, each sub-query respecting its own module's read authorization (news only `PUBLISHED` unless the caller has `news:approve`/is the author; tasks/documents visible to all authenticated per their existing rules).

- [ ] **Step 1:** Failing test `Search_ReturnsTopFivePerModuleWithTotalCount` — seed 8 matching articles + 2 matching tasks, assert `news.items.Count == 5 && news.totalCount == 8`.
- [ ] **Step 2:** Implement `SearchService.SearchAsync(string q, long currentUserId, List<string> roles)` running four bounded `Take(5)` queries against `Article` (title/summary `LIKE`), `VanBan` (trichYeuVanBan/soHieuVanBan `LIKE`), `NhiemVuKhcn` (tenNhiemVu `LIKE`), `PolicyQuestion` (title/content `LIKE`) in parallel via `Task.WhenAll`, confirm test passes.
- [ ] **Step 3:** Controller (`[Authorize]`, 400 if `q` empty via `ApiException`) + DI + `curl` verify.
- [ ] **Step 4: Commit**

```bash
git add backend/src/Application/DTOs/SearchDtos.cs backend/src/Application/Services/Interfaces/ISearchService.cs \
        backend/src/Infrastructure/Services/SearchService.cs backend/src/API/Controllers/SearchController.cs \
        backend/tests/KHCN.UnitTests/Services/SearchServiceTests.cs
git commit -m "feat: Search module backend — cross-module /api/search endpoint"
```

### Task 10.2: Frontend — header `SearchBox` + results page

`SearchBox.tsx` (Phase 2-adjacent primitive, added now since it's search-specific: header input, debounced, submits to `/search?q=`), `SearchResultsPage.tsx` (grouped sections per module with a "xem tất cả N kết quả" link into that module's filtered list page — e.g. `/news?q=<term>`, which requires `NewsListPage` (Task 5.2) to already accept a `q` filter; confirm/add that param there if the original Task 5.2 implementation omitted it).

- [ ] **Step 1:** Failing test — typing a query and pressing Enter in `SearchBox` navigates to `/search?q=<term>`. — [ ] **Step 2:** Implement `SearchBox`, add it to `Layout.tsx`'s header, implement `SearchResultsPage`, pass the test. — [ ] **Step 3:** Route `/search`. — [ ] **Step 4:** Full regression + manual check (search a known article title, confirm it groups under "Tin tức"). — [ ] **Step 5: Commit**

```bash
git add frontend/src/components/ui/SearchBox.tsx frontend/src/pages/Search frontend/src/components/Layout.tsx \
        frontend/src/App.tsx frontend/src/services/api.ts frontend/src/types/api.ts frontend/src/pages/News/ListPage.tsx
git commit -m "feat: Search module frontend — header SearchBox, grouped results page"
```

---

## PHASE 11 — User management

### Task 11.1: Backend — `UserController` (CRUD over existing `User` entity)

**Files:** `backend/src/Application/DTOs/UserManagementDtos.cs`, `backend/src/Application/Services/Interfaces/IUserManagementService.cs` + impl, `backend/src/API/Controllers/UserController.cs`, DI, tests.

No new entity — `User`/`UserRole`/`Role` already exist (seen in `KhcnDbContext.cs`). Endpoints exactly per spec §27.9, all `ADMIN`-only except self-profile edit. Password: reuse the existing `PasswordHasher` static class already used by `AuthService.cs`.

- [ ] **Step 1:** Failing test `CreateUser_HashesPasswordAndAssignsRoles` — confirm fail, implement `CreateAsync` (hash via `PasswordHasher.Hash`, insert `UserRole` rows for each `roleId`), confirm pass. Second test: `CreateUser_DuplicateUsername_Throws409`.
- [ ] **Step 2:** `UpdateRoles`, `Lock`/`Unlock` (toggle `IsActive`, reusing the field already read by `AuthService.LoginAsync`'s `user.IsActive` check — confirms locking actually blocks login without new plumbing).
- [ ] **Step 3:** Controller + DI + `dotnet test` + `curl` verify (create a user, confirm they can log in; lock them, confirm login now 401s).
- [ ] **Step 4: Commit**

```bash
git add backend/src/Application/DTOs/UserManagementDtos.cs backend/src/Application/Services/Interfaces/IUserManagementService.cs \
        backend/src/Infrastructure/Services/UserManagementService.cs backend/src/API/Controllers/UserController.cs \
        backend/tests/KHCN.UnitTests/Services/UserManagementServiceTests.cs
git commit -m "feat: User management backend — UserController CRUD, lock/unlock, role assignment"
```

### Task 11.2: Frontend — Admin Users page

`AdminUsersPage.tsx` under a new `/admin` route group (Phase 12 finalizes the `/admin` shell — this task adds the page, Task 12.2 adds the surrounding admin sub-nav): `Table` of users with department/role columns, `Modal`-based create/edit form, lock/unlock `Button` per row. Route guarded by `<PrivateRoute permission="users:manage">`.

- [ ] **Step 1:** Failing test (renders a seeded user's username). — [ ] **Step 2:** Implement, pass. — [ ] **Step 3:** Route + (temporary top-level) nav item, replaced by the Admin sub-nav in Task 12.2. — [ ] **Step 4:** Full regression. — [ ] **Step 5: Commit**

```bash
git add frontend/src/types/api.ts frontend/src/services/api.ts frontend/src/pages/Admin/UsersPage.tsx \
        frontend/src/pages/Admin/UsersPage.test.tsx frontend/src/App.tsx
git commit -m "feat: Admin Users page — list/create/edit/lock"
```

---

## PHASE 12 — Roles & permissions

### Task 12.1: Backend — read-only role→permission matrix endpoint

**Files:** `backend/src/API/Controllers/RoleController.cs`, DI (none needed — this is stateless, reuses `AuthService.PermissionsForRoles` static map from Task 3.1), test.

Per spec §16, this is explicitly **not** an editable permission builder — `GET /api/roles/matrix` (`ADMIN`-only) returns `Dictionary<string, string[]>` built directly from `AuthService`'s existing `RolePermissions` map (change its access modifier from `private static readonly` to `internal static readonly` in Task 3.1's file so `RoleController` can read it — a one-line visibility change, not a redesign).

- [ ] **Step 1:** Failing test asserting the endpoint returns the same 5 role keys as `AuthService`'s map. — [ ] **Step 2:** Implement, pass. — [ ] **Step 3:** `dotnet build && dotnet test`, `curl` verify. — [ ] **Step 4: Commit**

```bash
git add backend/src/Infrastructure/Services/AuthService.cs backend/src/API/Controllers/RoleController.cs \
        backend/tests/KHCN.UnitTests/Controllers/RoleControllerTests.cs
git commit -m "feat: read-only /api/roles/matrix endpoint (admin visibility into role permissions)"
```

### Task 12.2: Frontend — Admin shell + Roles matrix view

**Files:** `frontend/src/pages/Admin/AdminLayout.tsx` (the one sidebar-within-sidebar exception per spec §21), `frontend/src/pages/Admin/RolesMatrixPage.tsx`, `frontend/src/App.tsx` (nest Users/Roles/Departments/Party cells/Audit-log routes under `/admin`), `frontend/src/components/Layout.tsx` (single `Quản trị` top-level nav item, `permission: 'users:manage'`, pointing at `/admin`).

`AdminLayout.tsx`: a slim second-level sub-nav (Users / Roles / Departments / Party cells / Audit log) rendered above an `<Outlet />`, matching spec §21's "sidebar sub-nav within the admin section, only place in the app using a sidebar-inside-sidebar." `RolesMatrixPage.tsx`: read-only table, rows = permissions, columns = the 5 roles, checkmark where granted (data from Task 12.1's endpoint).

- [ ] **Step 1:** Failing test for `RolesMatrixPage` rendering a checkmark in the right cell for a known role/permission pair from the mocked API response. — [ ] **Step 2:** Implement `AdminLayout`, `RolesMatrixPage`, pass. — [ ] **Step 3:** Nest routes, update nav, move `AdminUsersPage` (Task 11.2) under this shell (delete its temporary top-level nav item). — [ ] **Step 4:** Full regression. — [ ] **Step 5: Commit**

```bash
git add frontend/src/pages/Admin/AdminLayout.tsx frontend/src/pages/Admin/RolesMatrixPage.tsx \
        frontend/src/pages/Admin/RolesMatrixPage.test.tsx frontend/src/App.tsx frontend/src/components/Layout.tsx
git commit -m "feat: Admin shell with sub-nav, read-only Roles matrix page"
```

---

## PHASE 13 — Department / Party Cell

### Task 13.1: Backend — Department hierarchy + Đảng ủy/Chi bộ

**Files:** `backend/src/Domain/Entities/DangUy.cs`, `backend/src/Domain/Entities/ChiBo.cs`, `backend/src/Domain/Entities/ChiBoThanhVien.cs`, `database/migrations/007_add_department_hierarchy_and_party_cell.sql`, DTOs/services/controllers for `DepartmentController` (new, over existing `PhongBan`) and `DangUyController`/`ChiBoController` (new), tests.

Per spec §17/§18/§28: `PhongBan` gains nullable self-referencing `ParentDepartmentId`; `DangUy { Name }` → `ChiBo { Name, DangUyId (FK) }` → `ChiBoThanhVien { ChiBoId (FK), UserId (FK), RoleInCell }` — independent of `PhongBan` per the confirmed spec answer (A4). Endpoints per spec §27.10/§27.11.

- [ ] **Step 1:** Migration: `ALTER TABLE phong_ban ADD COLUMN parent_department_id BIGINT NULL, ADD CONSTRAINT fk_phong_ban_parent FOREIGN KEY (parent_department_id) REFERENCES phong_ban(id) ON DELETE SET NULL;` plus `CREATE TABLE dang_uy`, `CREATE TABLE chi_bo` (FK → `dang_uy`), `CREATE TABLE chi_bo_thanh_vien` (composite-safe: surrogate PK + unique key on `(chi_bo_id, user_id)`, FKs → `chi_bo` and `users`, `role_in_cell VARCHAR(20)`).
- [ ] **Step 2:** Failing test `DeleteDepartment_WithChildren_Throws409` (spec §27.10 explicitly requires this guard) — confirm fail, implement (check `_db.PhongBan.AnyAsync(p => p.ParentDepartmentId == id) || _db.Users.AnyAsync(u => u.PhongBanId == id)` before allowing delete, else throw `ApiException("CONFLICT", "Không thể xoá phòng ban đang có đơn vị con hoặc nhân sự.", 409)`), confirm pass. Second test: `AddChiBoMember_DuplicateUser_IsRejected`.
- [ ] **Step 3:** Controllers (`DepartmentController`: `ADMIN,MANAGER` write, all read; `DangUyController`: `ADMIN` write; `ChiBoController`: `ADMIN,MANAGER` write) + DI + `dotnet test` + apply migration + `curl` verify.
- [ ] **Step 4: Commit**

```bash
git add backend/src/Domain/Entities/DangUy.cs backend/src/Domain/Entities/ChiBo.cs backend/src/Domain/Entities/ChiBoThanhVien.cs \
        database/migrations/007_add_department_hierarchy_and_party_cell.sql \
        backend/src/Application/DTOs/DepartmentDtos.cs backend/src/Application/DTOs/PartyCellDtos.cs \
        backend/src/Application/Services/Interfaces/IDepartmentService.cs backend/src/Infrastructure/Services/DepartmentService.cs \
        backend/src/Application/Services/Interfaces/IPartyCellService.cs backend/src/Infrastructure/Services/PartyCellService.cs \
        backend/src/API/Controllers/DepartmentController.cs backend/src/API/Controllers/DangUyController.cs backend/src/API/Controllers/ChiBoController.cs \
        backend/tests/KHCN.UnitTests/Services/DepartmentServiceTests.cs backend/tests/KHCN.UnitTests/Services/PartyCellServiceTests.cs
git commit -m "feat: Department hierarchy + Đảng ủy/Chi bộ backend"
```

### Task 13.2: Frontend — Admin Departments + Party cell pages

`Admin/DepartmentsPage.tsx` (indented-tree table per spec §17, uses `Table` with a computed indent level from `parentDepartmentId` depth), `Admin/PartyCellsPage.tsx` (Đảng ủy list → Chi bộ list → member management `Modal`, per spec §18). Both added to the `AdminLayout` sub-nav (Task 12.2).

- [ ] **Step 1:** Failing test for `DepartmentsPage` rendering a child department indented under its parent (assert both names present; indentation itself isn't asserted, just parent-before-child DOM order). — [ ] **Step 2:** Implement, pass. — [ ] **Step 3:** Failing test for `PartyCellsPage` rendering a Chi bộ's member count; implement, pass. — [ ] **Step 4:** Routes under `/admin`, sub-nav entries. — [ ] **Step 5:** Full regression + manual walkthrough (create Đảng ủy → Chi bộ → add a member). — [ ] **Step 6: Commit**

```bash
git add frontend/src/types/api.ts frontend/src/services/api.ts frontend/src/pages/Admin/DepartmentsPage.tsx \
        frontend/src/pages/Admin/DepartmentsPage.test.tsx frontend/src/pages/Admin/PartyCellsPage.tsx \
        frontend/src/pages/Admin/PartyCellsPage.test.tsx frontend/src/pages/Admin/AdminLayout.tsx frontend/src/App.tsx
git commit -m "feat: Admin Departments (hierarchy) and Party cell pages"
```

---

## PHASE 14 — Approval workflow

This phase has **no new tasks** — it is a verification pass, since Documents (Task 6.1) and News (Task 5.1) already implement the confirmed 3-state workflow (spec §19), and `BaoCao` already had it before this plan started (Task 3.4 only fixed its authorization gap). The work here is closing the loop on the one piece spec §19 calls for that wasn't built module-by-module: the `StatusTimeline` UI (spec §10) sourced from the existing `AuditLog` mechanism.

### Task 14.1: `AuditLog` writes on every workflow transition + `StatusTimeline` component

**Files:**
- Modify: `backend/src/Infrastructure/Services/ArticleService.cs`, `backend/src/Infrastructure/Services/DocumentService.cs` (add `AuditLog` inserts in `SubmitAsync`/`ApproveAsync`/`RejectAsync` — check `backend/src/Infrastructure/Services/BaoCaoService.cs` first for the exact existing `AuditLog`-write call shape used by the proven `BaoCao` workflow, and call it identically from both new services rather than inventing a second logging call shape)
- Create: `frontend/src/components/ui/StatusTimeline.tsx`, `frontend/src/components/ui/StatusTimeline.test.tsx`
- Modify: `frontend/src/pages/News/DetailPage.tsx`, `frontend/src/pages/Documents/DetailPage.tsx` (render `StatusTimeline`, reusing the existing `auditLogService.getByEntity` call already used by `AuditHistory.tsx` — read that component first and reuse its data-fetching pattern rather than writing a new one)

**Interfaces:** Consumes `auditLogService.getByEntity(entityType, entityId)` (already exists per Phase 1 audit). Produces `<StatusTimeline entries: { action: string, byUser: string, at: string, note?: string }[] />`.

- [ ] **Step 1:** Grep the existing pattern: `grep -n "AuditLog" backend/src/Infrastructure/Services/BaoCaoService.cs`. Add the equivalent call at the end of each `Submit`/`Approve`/`Reject` method in `ArticleService.cs` and `DocumentService.cs`, using `entityType: "Article"` / `"VanBan"` respectively.
- [ ] **Step 2:** Backend regression: `dotnet build && dotnet test`.
- [ ] **Step 3:** Write the failing `StatusTimeline` test (renders 2 entries in order with action/user/date), confirm it fails, implement (a simple vertical list — icon per action type, reusing `lucide-react` icons already used elsewhere in `components/ui/`), confirm it passes.
- [ ] **Step 4:** Wire it into `News/DetailPage.tsx` and `Documents/DetailPage.tsx` below the existing content, using each page's own `id` param with `auditLogService.getByEntity('Article', id)` / `getByEntity('VanBan', id)`.
- [ ] **Step 5:** Full regression + manual check: submit and approve a document, confirm both events appear in order on its detail page.
- [ ] **Step 6: Commit**

```bash
git add backend/src/Infrastructure/Services/ArticleService.cs backend/src/Infrastructure/Services/DocumentService.cs \
        frontend/src/components/ui/StatusTimeline.tsx frontend/src/components/ui/StatusTimeline.test.tsx \
        frontend/src/components/ui/index.ts frontend/src/pages/News/DetailPage.tsx frontend/src/pages/Documents/DetailPage.tsx
git commit -m "feat: audit-log every workflow transition, render StatusTimeline on News/Document detail"
```

---

## PHASE 15 — Authentication

Login/JWT already work (Phase 1 audit found `AuthController`/`AuthService` sound); this phase closes the two real gaps the audit + spec §20 flagged: hardcoded CORS origin and no environment separation for JWT config exposure.

### Task 15.1: Env-driven CORS origin, appsettings hardening

**Files:** `backend/src/API/Program.cs:18-26`, `backend/src/API/appsettings.json`, `backend/src/API/appsettings.Development.json` (create if absent).

- [ ] **Step 1:** Replace the hardcoded origin in `Program.cs`:
```csharp
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:5173" };

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(allowedOrigins).AllowAnyMethod().AllowAnyHeader().AllowCredentials();
    });
});
```
- [ ] **Step 2:** Add `"Cors": { "AllowedOrigins": ["http://localhost:5173"] }` to `appsettings.json` (and a `Development` override if a different local port is ever used).
- [ ] **Step 3:** Verify: `dotnet build && dotnet run --project src/API/KHCN.Api.csproj`, confirm the frontend at `localhost:5173` still authenticates successfully (no CORS console errors).
- [ ] **Step 4: Commit**

```bash
git add backend/src/API/Program.cs backend/src/API/appsettings.json
git commit -m "fix: CORS allowed origins read from configuration instead of hardcoded"
```

### Task 15.2: Login form-level error rendering matches spec §20

**Files:** `frontend/src/pages/LoginPage.tsx` (already renders a single non-field-specific error per spec §20's "don't reveal which field was wrong" — verify only, no code change expected), `frontend/src/pages/LoginPage.test.tsx` (new).

- [ ] **Step 1:** Write a test asserting invalid credentials show one generic message and neither the username nor password field individually shows an error style.
- [ ] **Step 2:** Run it — expected to **pass immediately** against the current `LoginPage.tsx` (Task 3.2 only changed the `login()` call signature, not the error-rendering branch). If it fails, fix `LoginPage.tsx` to match; otherwise this task is verification-only.
- [ ] **Step 3: Commit** (only if Step 2 required a code change; otherwise commit just the new test)

```bash
git add frontend/src/pages/LoginPage.test.tsx
git commit -m "test: verify Login error UX matches spec (single non-field-specific message)"
```

---

## PHASE 16 — API integration

This phase is the mechanical follow-up flagged in Task 3.5: apply the already-proven `PagedResult<T>` + `Table`/`Pagination` pattern to the remaining existing list endpoints, plus a full FE/BE contract re-audit now that ~10 new endpoints exist.

### Task 16.1: Paginate `HoiDong`, `BaoCao`, `CaNhan` list endpoints

**Files:** `backend/src/API/Controllers/HoiDongController.cs`, `backend/src/API/Controllers/BaoCaoController.cs`, `backend/src/API/Controllers/CaNhanController.cs` + their `Interfaces`/`Infrastructure` service pairs, `backend/tests/KHCN.UnitTests/Services/` (one pagination test per service, same shape as `NhiemVuServicePaginationTests`), `frontend/src/services/api.ts`, `frontend/src/pages/HoiDong/ListPage.tsx`, `frontend/src/pages/BaoCao/ListPage.tsx`.

Exact repeat of Task 3.5 Steps 1–12 applied to three more services/controllers/pages — same `PagedResult<T>` type, same `Skip`/`Take` pattern, same `Table`/`Pagination` wiring. `AuditLogController` is **not** in scope here — its `GetByEntity` action stays exactly as-is per BC-2, and its new admin-browsing endpoint is a separate, purpose-built pagination in Task 16.2, not a retrofit of the existing action. `CaNhan` doesn't currently have a dedicated FE list page (`CaNhanController` is read-only reference data) — only the backend `Skip`/`Take` + `PagedResult<T>` change applies to it in this task; `caNhanService` is currently only consumed as an id→name lookup inside other pages' dropdowns per the Phase 1 audit, which doesn't need pagination since those dropdowns don't paginate.

- [ ] **Step 1 (HoiDong):** Write failing pagination test → implement → pass → wire `HoiDong/ListPage.tsx` to `Table`/`Pagination` exactly as Task 3.5 Step 10 did for `NhiemVu/ListPage.tsx`.
- [ ] **Step 2 (BaoCao):** Same, for `BaoCaoController.GetByNhiemVu` and `BaoCao/ListPage.tsx`.
- [ ] **Step 3 (CaNhan):** Same, backend-only (`CaNhanController.GetAll` gains `page`/`pageSize`, `PagedResult<CaNhanDto>`; no FE page changes needed since existing FE lookups take the first page implicitly and aren't paginated UI).
- [ ] **Step 4:** Full backend + frontend regression: `dotnet test` and `npm run test && npm run type-check && npm run build`.
- [ ] **Step 5: Commit**

```bash
git add backend/src/API/Controllers/HoiDongController.cs backend/src/API/Controllers/BaoCaoController.cs \
        backend/src/API/Controllers/CaNhanController.cs \
        backend/src/Application/Services/Interfaces backend/src/Infrastructure/Services backend/tests/KHCN.UnitTests/Services \
        frontend/src/services/api.ts frontend/src/pages/HoiDong/ListPage.tsx frontend/src/pages/BaoCao/ListPage.tsx
git commit -m "feat: paginate HoiDong, BaoCao, CaNhan endpoints (completes Task 3.5's pattern; AuditLog handled separately per BC-2)"
```

### Task 16.2: Admin Audit Log page — new browsing endpoint + UI (per BC-2, does not reuse `GetByEntity`)

Per the Breaking Changes register (BC-2), `AuditLogController.GetByEntity` is scoped to one entity and stays open to all authenticated users because `AuditHistory.tsx` depends on it on pages STAFF/USER already see — it cannot be restricted to `MANAGER,ADMIN` and it isn't a browsable list (no pagination, requires `entityType`+`entityId`). This task adds a **separate, new, unscoped, paginated** endpoint for admin browsing instead, so the two features stay independent and neither can accidentally regress the other.

**Files:**
- Modify: `backend/src/Application/Services/Interfaces/IAuditLogService.cs`, `backend/src/Infrastructure/Services/AuditLogService.cs` (add a second method, do not change `GetByEntityAsync`'s signature or behavior)
- Modify: `backend/src/API/Controllers/AuditLogController.cs` (add a new action, do not touch `GetByEntity`)
- Create: `backend/tests/KHCN.UnitTests/Services/AuditLogServiceBrowseTests.cs`
- Create: `frontend/src/pages/Admin/AuditLogPage.tsx`, `frontend/src/pages/Admin/AuditLogPage.test.tsx`
- Modify: `frontend/src/services/api.ts`, `frontend/src/types/api.ts`, `frontend/src/App.tsx`, `frontend/src/pages/Admin/AdminLayout.tsx` (sub-nav entry)

**Interfaces:** Produces `GET /api/audit-log/all?entityType=&page=&pageSize=` → `PagedResult<AuditLogEntryDto>`, `[Authorize(Roles = "MANAGER,ADMIN")]` on this new action only.

- [ ] **Step 1: Write the failing regression + feature tests together**

```csharp
// backend/tests/KHCN.UnitTests/Services/AuditLogServiceBrowseTests.cs — add alongside a reflection
// check (same shape as Task 3.4's AuthorizationMatrixTests) asserting the NEW action carries
// [Authorize(Roles="MANAGER,ADMIN")] while GetByEntity still does not.
```
Run: `dotnet test backend/tests/KHCN.UnitTests --filter AuditLogServiceBrowseTests` → FAIL (method/action don't exist yet).

- [ ] **Step 2: Implement `GetAllPagedAsync` on the service and a new `GetAll` action on the controller** — same `Skip`/`Take`/`PagedResult<T>` pattern as every other paginated list in this plan (Task 3.5). Confirm the test passes, then re-run `AuthorizationMatrixTests` (Task 3.4) to reconfirm `GetByEntity` is still unrestricted.

- [ ] **Step 3:** `AuditLogPage.tsx` — `Table` of entries (who/what/when/entity), filterable by entity type, calling the new `auditLogService.getAllPaged(...)`. Route `/admin/audit-log`, `<PrivateRoute permission="users:manage">`.

- [ ] **Step 4:** Failing FE test rendering a seeded entry's action + user → implement → pass. Route + sub-nav entry.

- [ ] **Step 5:** Full regression (backend + frontend).

- [ ] **Step 6: Commit**

```bash
git add backend/src/Application/Services/Interfaces/IAuditLogService.cs backend/src/Infrastructure/Services/AuditLogService.cs \
        backend/src/API/Controllers/AuditLogController.cs backend/tests/KHCN.UnitTests/Services/AuditLogServiceBrowseTests.cs \
        frontend/src/pages/Admin/AuditLogPage.tsx frontend/src/pages/Admin/AuditLogPage.test.tsx \
        frontend/src/services/api.ts frontend/src/types/api.ts frontend/src/App.tsx frontend/src/pages/Admin/AdminLayout.tsx
git commit -m "feat: admin-only paginated audit-log browsing endpoint, distinct from the existing per-entity GetByEntity (BC-2)"
```

### Task 16.3: FE/BE contract re-audit across all new endpoints

**Files:** none modified — this is a verification task; any mismatch found gets its own follow-up commit against the specific file where the mismatch lives.

- [ ] **Step 1:** For every service object added in Phases 5–13 (`articleService`, `documentService`... through `partyCellService`), run `grep -n "api\.\(get\|post\|put\|delete\)" frontend/src/services/api.ts` and cross-check each URL string + params against the corresponding controller's `[Route]`/`[Http*]` attributes (`grep -rn "\[Http" backend/src/API/Controllers`), confirming: method matches, path matches (case-insensitive), param names match, request body shape matches the DTO, response shape matches the FE type.
- [ ] **Step 2:** For every new list endpoint, confirm the FE always passes `page`/`pageSize` and reads `{ items, totalCount, page, pageSize }` — not a bare array (the one pattern most likely to silently drift across ~10 new modules written in separate tasks).
- [ ] **Step 3:** For every new mutating endpoint, confirm the FE catches errors via the existing `getErrorMessage(err, fallback)` helper (Phase 1 audit's `services/api.ts:123-131`) so the standard error envelope's `message` (Task 1.4) surfaces correctly instead of a generic fallback.
- [ ] **Step 4:** Log findings directly as GitHub-style TODO comments is explicitly disallowed by this plan's "no placeholder" rule for *new* code — so any mismatch found here is fixed immediately in the same commit as this task, not deferred. If zero mismatches are found, this task's only artifact is the commit message documenting that the sweep was run.
- [ ] **Step 5: Commit**

```bash
git commit --allow-empty -m "chore: FE/BE contract re-audit across Phases 5-13 endpoints — no drift found"
```
(Use `--allow-empty` only if Step 4 found nothing to fix; otherwise the fix commits from Step 4 supersede this and this step is skipped.)

---

## PHASE 17 — Database

### Task 17.1: Consolidate migrations, refresh `database-erd.md`

**Files:** `database/migrations/001_add_news.sql` … `007_add_department_hierarchy_and_party_cell.sql` (already created in Phases 5–13 — this task only sequences and documents them), `database/database-erd.md`, `database/README.md` (create — a short "apply migrations in order" note since none existed before this plan).

- [ ] **Step 1:** Confirm every migration file created in Phases 5–13 is present and numbered contiguously 001–00N; renumber if any gaps exist from task reordering during implementation.
- [ ] **Step 2:** Run all of them in order against a fresh copy of the existing dev database dump to confirm zero FK errors, zero duplicate constraints:
```bash
mysql -uroot -p -e "CREATE DATABASE khcn_system_migration_check;"
mysql -uroot -p khcn_system_migration_check < database/database.sql
mysql -uroot -p khcn_system_migration_check < database/seed.sql
for f in database/migrations/*.sql; do mysql -uroot -p khcn_system_migration_check < "$f"; done
```
Expected: no errors from any file; `mysql -uroot -p khcn_system_migration_check -e "SHOW TABLES;"` lists all original 47 tables plus the new ones (`article`, `article_category`, `dang_uy`, `chi_bo`, `chi_bo_thanh_vien`, `calendar_event`, `policy_question`, `policy_answer`, `media_album`, `media_item`).
- [ ] **Step 3:** Drop the check database: `mysql -uroot -p -e "DROP DATABASE khcn_system_migration_check;"`.
- [ ] **Step 4:** Append the new entities/relationships to `database/database-erd.md` in its existing Mermaid `erDiagram` format, e.g.:
```mermaid
erDiagram
    ARTICLE_CATEGORY ||--o{ ARTICLE : has
    USERS ||--o{ ARTICLE : authors
    USERS ||--o{ CALENDAR_EVENT : creates
    PHONG_BAN ||--o{ CALENDAR_EVENT : scopes
    DANG_UY ||--o{ CHI_BO : has
    CHI_BO ||--o{ CHI_BO_THANH_VIEN : has
    USERS ||--o{ CHI_BO_THANH_VIEN : "is member of"
    PHONG_BAN ||--o{ PHONG_BAN : "parent of"
    POLICY_QUESTION ||--o{ POLICY_ANSWER : has
    MEDIA_ALBUM ||--o{ MEDIA_ITEM : contains
    ARTICLE ||--o{ MEDIA_ITEM : "cover"
    VAN_BAN }o--|| USERS : "approved by"
```
- [ ] **Step 5:** Write `database/README.md`:
```markdown
# Database setup

1. `mysql -uroot -p < database.sql` — base schema (existing 47 tables).
2. `mysql -uroot -p khcn_system < seed.sql` — demo data.
3. Apply migrations **in numeric order**: `for f in migrations/*.sql; do mysql -uroot -p khcn_system < "$f"; done`.

`database.sql` + `migrations/*.sql` together are the source of truth. There is no EF Core `Migrations/` folder in this repo — `db.Database.Migrate()` in `Program.cs` is a currently-inert call kept for future adoption, not the deployment mechanism today.
```
- [ ] **Step 6: Commit**

```bash
git add database/database-erd.md database/README.md
git commit -m "docs: document new entities in ERD, add database setup README covering migrations"
```

---

## PHASE 18 — Responsive

### Task 18.1: Mobile nav drawer + responsive Table/Calendar fallback

**Files:** `frontend/src/components/Layout.tsx` (hamburger-triggered drawer below `md`, per spec §23), `frontend/src/components/ui/Table.tsx` (Task 2.4 — add a `<md` stacked-card fallback), `frontend/src/pages/Calendar/CalendarPage.tsx` (default to the list `Tabs` view below `md`), `frontend/src/components/ui/Table.test.tsx` (add a viewport-driven test case).

- [ ] **Step 1:** Write a failing test asserting `Table` renders `data-testid="table-mobile-row"` elements (not `<table>`) when rendered under a mocked narrow viewport (use `window.matchMedia` mock + a `useMediaQuery('(min-width: 768px)')` hook created for this task in `frontend/src/hooks/useMediaQuery.ts`).
- [ ] **Step 2:** Implement `useMediaQuery`, confirm the test still needs work, then branch `Table.tsx`'s render on `isDesktop` — desktop keeps the existing `<table>` JSX unchanged, mobile renders one `card`-styled block per row with `label: value` pairs built from `columns`.
- [ ] **Step 3:** Confirm the test passes; run the full `Table.test.tsx` suite to confirm the desktop-path tests (Task 2.4) still pass unchanged.
- [ ] **Step 4:** `Layout.tsx`: wrap the existing `<aside>` in a `<div className="hidden md:flex">` for desktop, add a `<Drawer>`-based mobile equivalent (reuses the `Modal` primitive's overlay pattern but slides from the left — implement as a small variant inline in `Layout.tsx` rather than generalizing `Modal` itself, since a slide-in drawer and a centered dialog have different enough layout needs that forcing one component to do both would compromise both, per this plan's Global Constraints against unnecessary abstraction) triggered by a hamburger `IconButton` shown only `<md`.
- [ ] **Step 5:** `CalendarPage.tsx`: default `activeTab` to `'list'` when `!isDesktop` (via the same `useMediaQuery` hook) on mount.
- [ ] **Step 6:** Manual verification: `npm run dev`, resize the browser to <768px, confirm the nav collapses to a hamburger, `/nhiem-vu` renders stacked cards, `/calendar` defaults to list view.
- [ ] **Step 7:** Full regression: `npm run test && npm run type-check && npm run build`.
- [ ] **Step 8: Commit**

```bash
git add frontend/src/hooks/useMediaQuery.ts frontend/src/components/ui/Table.tsx frontend/src/components/ui/Table.test.tsx \
        frontend/src/components/Layout.tsx frontend/src/pages/Calendar/CalendarPage.tsx
git commit -m "feat: responsive nav drawer, Table mobile card fallback, Calendar list-view default on mobile"
```

---

## PHASE 19 — Testing

### Task 19.1: Backend integration test — one full request pipeline per module

**Files:** `backend/tests/KHCN.IntegrationTests/KHCN.IntegrationTests.csproj` (new project, `WebApplicationFactory<Program>`-based), `backend/tests/KHCN.IntegrationTests/ArticleWorkflowIntegrationTests.cs`, `backend/tests/KHCN.IntegrationTests/AuthorizationIntegrationTests.cs`, `backend/KHCN.sln`.

Unit tests (Phases 1–14) cover service logic in isolation against the EF Core in-memory provider; this task adds the one integration layer missing so far — a real HTTP round trip through routing + model binding + `[Authorize]` + the exception middleware together, which unit tests structurally cannot catch (e.g. a typo in a `[Route]` string, or an `[Authorize(Roles=...)]` that's syntactically fine but never actually reached because of a routing conflict).

- [ ] **Step 1:** Scaffold the integration test project (same `csproj` shape as Task 1.3, plus `Microsoft.AspNetCore.Mvc.Testing`), add to `KHCN.sln`.
- [ ] **Step 2:** Write `AuthorizationIntegrationTests.Approve_AsStaffRole_Returns403_AsReviewer_Returns200` — spins up `WebApplicationFactory<Program>` against an in-memory DB override (via `WithWebHostBuilder` replacing `KhcnDbContext`'s provider), seeds one Draft `Article`, issues two real HTTP `POST /api/articles/{id}/submit` + `POST /api/articles/{id}/approve` calls with hand-built JWTs for a STAFF-only and a REVIEWER token respectively, asserts `403` then `200`.
- [ ] **Step 3:** Confirm it fails for the right reason first (no test infra existed), then get it green.
- [ ] **Step 4:** Add `ArticleWorkflowIntegrationTests.FullLifecycle_Draft_Submit_Approve_ReturnsPublished` as a second end-to-end case.
- [ ] **Step 5:** Run: `dotnet test backend/tests/KHCN.IntegrationTests` → both pass. Run `dotnet test` (whole solution) → everything green.
- [ ] **Step 6: Commit**

```bash
git add backend/tests/KHCN.IntegrationTests backend/KHCN.sln
git commit -m "test: add integration test project covering real HTTP auth + workflow round trips"
```

### Task 19.2: Frontend — one interaction test per new page's primary action

**Files:** none new — this is a coverage-gap check against tests already written per-page in Phases 5–13.

- [ ] **Step 1:** Run `npm run test -- --coverage` (add `@vitest/coverage-v8` as a dev dependency if not already present from Task 2.2's install) and review the summary for `pages/News`, `pages/Documents`, `pages/Calendar`, `pages/PolicyQuestions`, `pages/Media`, `pages/Search`, `pages/Admin`.
- [ ] **Step 2:** For any page directory with 0% coverage (meaning its Phase 5–13 task's test was skipped or lost during implementation), write the missing test now using the exact pattern established for that page's sibling `ListPage.test.tsx` in its own phase — do not defer.
- [ ] **Step 3:** Re-run `npm run test -- --coverage`, confirm every new page directory has at least one passing test.
- [ ] **Step 4: Commit**

```bash
git add frontend/package.json
git commit -m "test: add @vitest/coverage-v8, verify every new page has interaction test coverage"
```
(Add any missing per-page test files found in Step 2 to this same commit.)

---

## PHASE 20 — Visual QA

### Task 20.1: Manual cross-browser/role QA pass

**Files:** none — this is a manual verification task, not a code task. No commit unless it surfaces a bug, in which case that bug gets its own fix + commit against the specific file, following this plan's normal task shape (not documented here since the bug is unknown until QA runs).

- [ ] **Step 1:** Run the full stack locally: `mysql -uroot -p < database/database.sql && mysql -uroot -p khcn_system < database/seed.sql && for f in database/migrations/*.sql; do mysql -uroot -p khcn_system < "$f"; done`, `cd backend && dotnet run --project src/API/KHCN.Api.csproj`, `cd frontend && npm run dev`.
- [ ] **Step 2:** Walk every page listed in spec §7–§26 as one ADMIN-role account: Homepage, News (create→submit→approve→published), Documents (same), Calendar (create event), Policy Q&A (ask+answer), Media (upload album), Search (query hitting all 4 modules), Admin (Users/Roles/Departments/Party cells/Audit log), Login, responsive breakpoints (resize to 375px/768px/1440px).
- [ ] **Step 3:** Repeat the walkthrough as a `STAFF`-role account, confirming: create actions visible, approve actions hidden, `/admin` route shows the `RoleRoute` 403 state (Task 3.3), nav items requiring `users:manage`/`calendar:manage`/etc. are absent from the sidebar.
- [ ] **Step 4:** Repeat as a `USER`-role account, confirming: read-only access everywhere, no create buttons, Policy Q&A "ask a question" still available (spec §12 — any authenticated user can ask).
- [ ] **Step 5:** Check every `EmptyState`/`LoadingState`/`ErrorState` at least once by triggering it directly (empty filter result, throttled network in devtools, backend stopped mid-request) — confirms Phase 2's primitives are actually reached, not just imported.
- [ ] **Step 6:** Record findings. Any defect found gets a fresh task appended to this plan (or a follow-up plan, if the defect is large enough to need its own TDD cycle) rather than being patched silently outside the plan's tracked tasks.

---

## Self-review

**Spec coverage:** Every one of the design spec's §1–26 UI sections and §27 API modules maps to at least one task above — Phase 1–4 covers §1–7 + §20 (login, verified in 15.2) + the pagination/error/RBAC global conventions from §27.0–27.2; Phases 5–13 cover §8–18 (News/Documents/Calendar/Policy Q&A/Media/Search/User mgmt/Roles/Department/Party cell) 1:1 by name; Phase 14 covers §19; Phase 15 covers the CORS/error-UX parts of §20 not already handled by the existing, audited-sound `AuthController`; Phase 16 covers the remainder of §27; Phase 17 covers §28 (new DB entities); Phase 18 covers §23; Phase 19/20 cover the plan's own "don't break existing functionality" and verification requirements rather than a spec section directly. §21 (Admin pages) is covered across Tasks 11.2/12.2/13.2/16.2. §22 (Footer) has no dedicated task — it's a static content change with no logic, folded into Task 3.3's `Layout.tsx` work as an implementer note: **gap found and closed** — add a `Footer` component (single consolidated block per spec §22) to Task 3.3 Step 5's scope. §24–26 (Loading/Empty/Error states) are pre-existing (`LoadingState`/`EmptyState`/`ErrorState` already in the codebase per Phase 1 audit) and reused throughout, exercised concretely by Task 20.1 Step 5.

**Placeholder scan:** No "TBD"/"TODO"/"handle appropriately" language appears in any task above; every code step contains real, compilable-shape code or an explicit exact grep/read command used to ground the next step in the real file rather than an assumption. The two spots that most resemble a placeholder — Task 16.1's note that `CaNhan` gets no dedicated FE page, and Phase 14's "no new tasks" — are explicit scope decisions with stated reasons, not deferred work.

**Type consistency:** `PagedResult<T>` (Task 3.5) is reused with identical field names (`items/totalCount/page/pageSize`) in every later paginated task. `ApiException(code, message, statusCode, errors)` (Task 1.4) is the single error-throwing mechanism reused by every workflow method from Task 5.1 onward. `hasPermission(permission: string)` (Task 3.2) is the single authorization-check function reused by every gated UI element from Task 3.3 onward — no task introduces a second, differently-named permission-check helper.

**Fix applied:** Footer gap noted above — Task 3.3 Step 5 now additionally includes: add `frontend/src/components/Footer.tsx` (org name/address, contact, copyright line, single consolidated block, no columns/social icons per spec §22) rendered inside `Layout.tsx`'s `<main>` wrapper below `{children}`.

## Revision — Compatibility Review (2026-08-14)

Re-reviewed against explicit priority order: preserve existing functionality > preserve API compatibility > preserve database data > refactor safely > improve architecture > improve UI. Findings are recorded in the **Breaking Changes & Compatibility Register** near the top of this document (BC-1 through BC-7) rather than scattered inline, so every future task addition to this plan has one place to check before touching an existing `[Authorize]` attribute, response shape, or column default.

**What changed from the original draft:**
- **Task 3.4 was narrowed.** The original version restricted `NhiemVuController`, `HoiDongController`'s writes, and `FileUploadController` to `STAFF,MANAGER,ADMIN`, and locked the entire `AuditLogController` to `MANAGER,ADMIN`. Seed data (`database/seed.sql:31`) shows a live `USER`-role account (`donvi.chutri`), and `AuditLogController.GetByEntity` is depended on by `AuditHistory.tsx` on pages STAFF/USER already view — restricting either would have broken working functionality, violating priority #1. The task now applies only the two unambiguous bugs (`BaoCao.Approve`, `PhieuChamDiemController` writes — both currently have *zero* role check, not a designed-open workflow) and explicitly defers the rest pending product-owner sign-off (BC-1).
- **Task 6.1's migration was fixed to preserve data semantics** (BC-5): existing `VanBan` rows are now backfilled to `APPROVED` instead of silently inheriting the new column's `DRAFT` default, so priority #3 (preserve database data) holds — no already-final document disappears from a future "approved" view.
- **Task 16.2 no longer retrofits pagination onto `AuditLogController.GetByEntity`** — it adds a new, separate, purpose-built endpoint instead, so the admin feature and the existing history feature can never regress each other again, even as this plan's later phases are implemented by different people/subagents over time.
- **BC-4** (list-endpoint response shape changing from array to `PagedResult<T>`) and **BC-6** (color token change) are recorded as *flagged, not blocking* — both are genuine deviations from current behavior, but the register documents why each is safe to proceed on (no external API consumer found; the color change is purely presentational and was the explicitly approved spec direction) rather than silently assuming so.

**No other tasks in Phases 1–20 were found to alter an existing endpoint's behavior, an existing response shape, or existing data outside of what's now listed in the register** — the additive-only new modules (Phases 5–13), the new migrations' `CREATE TABLE`/nullable-`ALTER TABLE ADD COLUMN` shapes, and the JWT/session mechanics (Phase 15) were re-checked against this same priority order and found to only ever add, never narrow or reinterpret, existing behavior.

