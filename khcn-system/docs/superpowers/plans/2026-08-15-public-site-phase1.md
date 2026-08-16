# Public User Site — Phase 1 (Shell + Homepage + News) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a genuinely public, unauthenticated section of the site (homepage + news list/detail) sharing the existing ASP.NET Core backend and MySQL database, and move existing internal News management under `/quan-tri/tin-tuc` to free up the public `/tin-tuc` path.

**Architecture:** Backend: remove the class-level `[Authorize]` on `BaiVietController` (its 5 mutating actions already carry their own role attributes, so this exposes only the 3 GET actions). Frontend: new `PublicLayout` + `PublicRoute` wrapper rendering a public nav/footer shell with no auth check; new public Homepage/News pages consuming the same `baiVietService` the internal admin already uses; existing internal News pages relocate under `AdminLayout`'s `/quan-tri/tin-tuc*` routes.

**Tech Stack:** ASP.NET Core 8 (Controllers/Services/EF Core, Pomelo MySQL), xUnit + EF InMemory for unit tests; React 18 + TypeScript + Vite, React Router, TanStack Query, Tailwind.

**Spec:** `khcn-system/docs/superpowers/specs/2026-08-15-public-site-phase1-design.md`

## Global Constraints

- No new database migration — zero schema changes this phase.
- No new publication workflow — reuse `BaiViet`'s existing `NHAP → CHO_DUYET → DA_DANG` / `TU_CHOI` states exactly as implemented.
- Create/Update/Submit/Approve/Reject stay protected exactly as they are today (`STAFF,MANAGER,ADMIN` / `REVIEWER,MANAGER,ADMIN`) — do not touch their attributes.
- `GetById`'s existing behavior (404, not 403, for non-visible articles) must not change.
- No changes to `Layout.tsx`'s internal shell behavior for logged-in users beyond removing the now-relocated "Tin tức" nav entry, and no changes to `VanBanService`/`SuKienService`/`CauHoiChinhSachService`/`MediaService` visibility logic.
- Homepage/list news cards are text-only (no cover image — `BaiViet` has no such field, A2).
- `/gioi-thieu` is a one-line placeholder page only (A1) — no real About content this phase.
- No pagination work — News has none anywhere in the app yet (matches existing pattern).

---

### Task 1: Backend — make News reads public, add missing unit test

**Files:**
- Modify: `backend/src/API/Controllers/BaiVietController.cs:11`
- Modify: `backend/tests/KHCN.UnitTests/Services/BaiVietServiceTests.cs`

**Interfaces:**
- Consumes: `IBaiVietService.GetByIdAsync(long id, bool includeUnpublished, long? currentUserId)` (existing, unchanged signature).
- Produces: nothing new — this task only removes an attribute and adds test coverage.

- [ ] **Step 1: Write the failing test** — add to `BaiVietServiceTests.cs`, after `GetAllAsync_HidesUnpublishedFromPublicView`:

```csharp
    [Fact]
    public async Task GetByIdAsync_HidesUnpublishedFromPublicView()
    {
        var db = NewDb();
        db.DanhMucBaiViet.Add(new DanhMucBaiViet { Id = 1, Ten = "Thông báo", Slug = "thong-bao" });
        db.BaiViet.Add(new BaiViet { Id = 1, TieuDe = "Draft", TomTat = "S", NoiDung = "C", DanhMucId = 1, TacGiaId = 1, TrangThai = "NHAP" });
        db.SaveChanges();
        var service = new BaiVietService(db);

        var publicView = await service.GetByIdAsync(1, includeUnpublished: false, currentUserId: null);

        Assert.Null(publicView);
    }

    [Fact]
    public async Task GetByIdAsync_ShowsPublishedToPublicView()
    {
        var db = NewDb();
        db.DanhMucBaiViet.Add(new DanhMucBaiViet { Id = 1, Ten = "Thông báo", Slug = "thong-bao" });
        db.BaiViet.Add(new BaiViet { Id = 1, TieuDe = "Published", TomTat = "S", NoiDung = "C", DanhMucId = 1, TacGiaId = 1, TrangThai = "DA_DANG" });
        db.SaveChanges();
        var service = new BaiVietService(db);

        var publicView = await service.GetByIdAsync(1, includeUnpublished: false, currentUserId: null);

        Assert.NotNull(publicView);
        Assert.Equal("Published", publicView!.TieuDe);
    }
```

- [ ] **Step 2: Run tests to verify the new ones fail or pass against current behavior**

Run: `cd backend && dotnet test --filter "FullyQualifiedName~BaiVietServiceTests"`
Expected: All pass already (this is service-layer logic, already correct — the gap was coverage, not behavior). Confirms baseline before the controller change.

- [ ] **Step 3: Remove the class-level `[Authorize]` on `BaiVietController`**

In `backend/src/API/Controllers/BaiVietController.cs`, delete line 11:

```csharp
[ApiController]
[Route("api/bai-viet")]
[Authorize]                    // <-- DELETE this line
public class BaiVietController : ControllerBase
```

Result:

```csharp
[ApiController]
[Route("api/bai-viet")]
public class BaiVietController : ControllerBase
```

- [ ] **Step 4: Build and run the full backend test suite**

Run: `cd backend && dotnet build && dotnet test`
Expected: Build succeeds, all tests pass (including the 2 new ones and the 3 existing `BaiVietServiceTests`), no other test regressed.

- [ ] **Step 5: Real E2E lifecycle verification against the running server**

Start the backend (`cd backend/src/API && dotnet run`) if not already running. Log in as an existing STAFF user (e.g. `staff`/seeded password) to get a JWT, then run this sequence with `curl`, asserting each response body/status:

```bash
TOKEN_STAFF=$(curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"username":"staff","password":"<seeded-password>"}' | jq -r .token)
TOKEN_REVIEWER=$(curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"username":"reviewer","password":"<seeded-password>"}' | jq -r .token)

# 1. Create -> NHAP, anonymous cannot see it
ID=$(curl -s -X POST http://localhost:5000/api/bai-viet -H "Authorization: Bearer $TOKEN_STAFF" -H "Content-Type: application/json" \
  -d '{"tieuDe":"E2E Test Article","danhMucId":1,"tomTat":"S","noiDung":"C"}' | jq -r .id)
curl -s http://localhost:5000/api/bai-viet | jq --arg id "$ID" '[.[] | select(.id == ($id|tonumber))] | length'   # expect 0
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5000/api/bai-viet/$ID                                    # expect 404

# 2. Submit -> CHO_DUYET, still hidden
curl -s -X POST http://localhost:5000/api/bai-viet/$ID/submit -H "Authorization: Bearer $TOKEN_STAFF"
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5000/api/bai-viet/$ID                                    # expect 404

# 3. Approve -> DA_DANG, now visible with correct content
curl -s -X POST http://localhost:5000/api/bai-viet/$ID/approve -H "Authorization: Bearer $TOKEN_REVIEWER"
curl -s http://localhost:5000/api/bai-viet/$ID | jq '.tieuDe, .trangThai'                                          # expect "E2E Test Article", "DA_DANG"
curl -s http://localhost:5000/api/bai-viet | jq --arg id "$ID" '[.[] | select(.id == ($id|tonumber))] | length'    # expect 1

# 4. Reject a second article -> TU_CHOI, hidden
ID2=$(curl -s -X POST http://localhost:5000/api/bai-viet -H "Authorization: Bearer $TOKEN_STAFF" -H "Content-Type: application/json" \
  -d '{"tieuDe":"E2E Reject Article","danhMucId":1,"tomTat":"S","noiDung":"C"}' | jq -r .id)
curl -s -X POST http://localhost:5000/api/bai-viet/$ID2/submit -H "Authorization: Bearer $TOKEN_STAFF"
curl -s -X POST http://localhost:5000/api/bai-viet/$ID2/reject -H "Authorization: Bearer $TOKEN_REVIEWER" -H "Content-Type: application/json" -d '{"lyDo":"test"}'
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5000/api/bai-viet/$ID2                                   # expect 404

# 5. Edit-while-published: UpdateAsync only allows NHAP/TU_CHOI, so exercise reject -> resubmit -> re-approve on article 1
curl -s -X POST http://localhost:5000/api/bai-viet/$ID/reject -H "Authorization: Bearer $TOKEN_REVIEWER" -H "Content-Type: application/json" -d '{"lyDo":"revise"}'
curl -s -X PUT http://localhost:5000/api/bai-viet/$ID -H "Authorization: Bearer $TOKEN_STAFF" -H "Content-Type: application/json" \
  -d '{"tieuDe":"E2E Test Article EDITED","danhMucId":1,"tomTat":"S2","noiDung":"C2"}'
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5000/api/bai-viet/$ID                                    # expect 404 (TU_CHOI, hidden)
curl -s -X POST http://localhost:5000/api/bai-viet/$ID/submit -H "Authorization: Bearer $TOKEN_STAFF"
curl -s -X POST http://localhost:5000/api/bai-viet/$ID/approve -H "Authorization: Bearer $TOKEN_REVIEWER"
curl -s http://localhost:5000/api/bai-viet/$ID | jq '.tieuDe'                                                      # expect "E2E Test Article EDITED"

# 6. Confirm mutating endpoints still reject anonymous callers
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:5000/api/bai-viet -H "Content-Type: application/json" -d '{}'  # expect 401
```

Report each assertion's actual result. This is real verification, not "it builds."

- [ ] **Step 6: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add backend/src/API/Controllers/BaiVietController.cs backend/tests/KHCN.UnitTests/Services/BaiVietServiceTests.cs
git commit -m "feat: make BaiViet read endpoints public, add GetByIdAsync visibility tests"
```

---

### Task 2: Frontend — relocate internal News management under `/quan-tri/tin-tuc`

**Files:**
- Create: `frontend/src/pages/Admin/News/ListPage.tsx` (moved from `frontend/src/pages/News/ListPage.tsx`)
- Create: `frontend/src/pages/Admin/News/DetailPage.tsx` (moved from `frontend/src/pages/News/DetailPage.tsx`)
- Create: `frontend/src/pages/Admin/News/CreatePage.tsx` (moved from `frontend/src/pages/News/CreatePage.tsx`)
- Delete: `frontend/src/pages/News/ListPage.tsx`, `frontend/src/pages/News/DetailPage.tsx`, `frontend/src/pages/News/CreatePage.tsx`
- Modify: `frontend/src/pages/Admin/AdminLayout.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/components/Layout.tsx`

**Interfaces:**
- Consumes: existing `baiVietService` from `@/services/api` (unchanged), existing UI primitives from `@/components/ui` (unchanged).
- Produces: `AdminNewsListPage`, `AdminNewsDetailPage`, `AdminNewsCreatePage` exported names, mounted at `/quan-tri/tin-tuc`, `/quan-tri/tin-tuc/:id`, `/quan-tri/tin-tuc/tao-moi`.

- [ ] **Step 1: Create `frontend/src/pages/Admin/News/ListPage.tsx`**

Full contents — read current `frontend/src/pages/News/ListPage.tsx`, keep all logic identical, only change: rename the exported function to `AdminNewsListPage`, remove the outer `<div className="mx-auto max-w-6xl px-8 py-8">` wrapper (AdminLayout's `<div className="min-w-0 flex-1">` already supplies width/padding — match the `AdminUsersPage` pattern which has no such wrapper), and update the two `navigate(...)` calls:
- `navigate('/tin-tuc/tao-moi')` → `navigate('/quan-tri/tin-tuc/tao-moi')`
- `` navigate(`/tin-tuc/${a.id}`) `` → `` navigate(`/quan-tri/tin-tuc/${a.id}`) ``

Concretely, take the existing file's JSX body and strip the outermost wrapping `<div className="mx-auto max-w-6xl px-8 py-8">...</div>` down to its children (a `<Fragment>`/bare top-level return of the inner content), matching how `AdminUsersPage.tsx` returns its content directly without an outer max-width container.

- [ ] **Step 2: Create `frontend/src/pages/Admin/News/DetailPage.tsx`**

Copy `frontend/src/pages/News/DetailPage.tsx` verbatim except:
- Rename exported function `NewsDetailPage` → `AdminNewsDetailPage`.
- Change `<BackLink to="/tin-tuc" label="Danh sách tin tức" />` → `<BackLink to="/quan-tri/tin-tuc" label="Danh sách tin tức" />`.
- Keep the outer `<div className="mx-auto max-w-3xl px-8 py-8">` wrapper as-is (this page's content is narrower than the admin container width, so its own max-width wrapper is intentional and stays, matching how `DepartmentsPage`/`PartyCellsPage` also keep their own inner containers — verify against those files' pattern; if they use the full-width AdminLayout container instead, drop this wrapper to match. Since `DetailPage` is a distinct narrower reading layout not a list/table, keep its own `max-w-3xl` wrapper).

- [ ] **Step 3: Create `frontend/src/pages/Admin/News/CreatePage.tsx`**

Copy `frontend/src/pages/News/CreatePage.tsx` verbatim except:
- Rename exported function `NewsCreatePage` → `AdminNewsCreatePage`.
- `` onSuccess: (res) => navigate(`/tin-tuc/${res.data.id}`) `` → `` navigate(`/quan-tri/tin-tuc/${res.data.id}`) ``
- `<BackLink to="/tin-tuc" label="Danh sách tin tức" />` → `<BackLink to="/quan-tri/tin-tuc" label="Danh sách tin tức" />`
- `onClick={() => navigate('/tin-tuc')}` (Hủy button) → `onClick={() => navigate('/quan-tri/tin-tuc')}`
- Keep its own `max-w-2xl` wrapper (a form page, same reasoning as Step 2).

- [ ] **Step 4: Delete the old files and stage the move**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git rm frontend/src/pages/News/ListPage.tsx frontend/src/pages/News/DetailPage.tsx frontend/src/pages/News/CreatePage.tsx
```

- [ ] **Step 5: Add "Tin tức" to `AdminLayout.tsx`'s nav**

In `frontend/src/pages/Admin/AdminLayout.tsx`:

```tsx
import { NavLink, Outlet } from 'react-router-dom'
import { Users2, Building2, Landmark, Newspaper } from 'lucide-react'

const adminNav = [
  { label: 'Tin tức', path: '/quan-tri/tin-tuc', icon: Newspaper },
  { label: 'Người dùng', path: '/quan-tri/nguoi-dung', icon: Users2 },
  { label: 'Phòng ban', path: '/quan-tri/phong-ban', icon: Building2 },
  { label: 'Đảng ủy / Chi bộ', path: '/quan-tri/chi-bo', icon: Landmark },
]
```

(Rest of the file unchanged.)

- [ ] **Step 6: Update `App.tsx` routing**

Remove the three top-level `/tin-tuc*` `PrivateRoute` blocks (lines 133-156 in the pre-change file):

```tsx
      <Route
        path="/tin-tuc"
        element={
          <PrivateRoute>
            <NewsListPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/tin-tuc/tao-moi"
        element={
          <PrivateRoute>
            <NewsCreatePage />
          </PrivateRoute>
        }
      />
      <Route
        path="/tin-tuc/:id"
        element={
          <PrivateRoute>
            <NewsDetailPage />
          </PrivateRoute>
        }
      />
```

Replace the three `News/*` imports:

```tsx
import { NewsListPage } from '@/pages/News/ListPage'
import { NewsDetailPage } from '@/pages/News/DetailPage'
import { NewsCreatePage } from '@/pages/News/CreatePage'
```

with:

```tsx
import { AdminNewsListPage } from '@/pages/Admin/News/ListPage'
import { AdminNewsDetailPage } from '@/pages/Admin/News/DetailPage'
import { AdminNewsCreatePage } from '@/pages/Admin/News/CreatePage'
```

Add nested routes under the existing `/quan-tri` block:

```tsx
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
        <Route path="nguoi-dung" element={<AdminUsersPage />} />
        <Route path="phong-ban" element={<DepartmentsPage />} />
        <Route path="chi-bo" element={<PartyCellsPage />} />
        <Route index element={<Navigate to="tin-tuc" replace />} />
      </Route>
```

(Change the `index` redirect target from `nguoi-dung` to `tin-tuc` since News is now the first/primary admin nav tab.)

- [ ] **Step 7: Remove "Tin tức" from `Layout.tsx`'s internal nav**

In `frontend/src/components/Layout.tsx`, remove this line from `navItems`:

```tsx
  { label: 'Tin tức', path: '/tin-tuc', icon: Newspaper },
```

Remove the now-unused `Newspaper` import from the lucide-react import line (verify no other usage in the file first — it is not used elsewhere in `Layout.tsx`).

- [ ] **Step 8: Type-check and build**

Run: `cd frontend && npm run type-check && npm run build`
Expected: No errors. If any remaining `/tin-tuc` or `NewsListPage`/`NewsDetailPage`/`NewsCreatePage` references surface as unresolved imports, fix them (this catches anything missed, e.g. any other file importing the old `News/*` paths — grep to confirm none exist: `grep -rn "pages/News/" frontend/src` should return nothing after this task).

- [ ] **Step 9: Manual dev-server smoke check**

Start `npm run dev` if not running, log in as `staff`, navigate to `/quan-tri/tin-tuc`, confirm the list loads, click into an article, confirm detail loads with working Submit/Approve/Reject buttons per role, create a new article via `/quan-tri/tin-tuc/tao-moi`, confirm it redirects to `/quan-tri/tin-tuc/<new-id>`. Report this as a functional check; explicitly note that visual/styling review still requires the user to look at the running app themselves.

- [ ] **Step 10: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add frontend/src/pages/Admin/News frontend/src/pages/Admin/AdminLayout.tsx frontend/src/App.tsx frontend/src/components/Layout.tsx
git commit -m "refactor: move internal News management under /quan-tri/tin-tuc"
```

---

### Task 3: Frontend — `PublicLayout` and `PublicRoute`

**Files:**
- Create: `frontend/src/components/PublicLayout.tsx`
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: existing `Footer` from `@/components/Footer` (reused as-is per spec §2), `NavLink`/`Link` from `react-router-dom`.
- Produces: `PublicLayout` component (props: `{ children: React.ReactNode }`), `PublicRoute` function component (props: `{ children: React.ReactNode }`) defined in `App.tsx` alongside `PrivateRoute`.

- [ ] **Step 1: Create `frontend/src/components/PublicLayout.tsx`**

```tsx
import { NavLink, Link } from 'react-router-dom'
import { Landmark, LogIn } from 'lucide-react'
import { Footer } from './Footer'

interface PublicLayoutProps {
  children: React.ReactNode
}

interface PublicNavItem {
  label: string
  path: string
}

const publicNavItems: PublicNavItem[] = [
  { label: 'Trang chủ', path: '/' },
  { label: 'Tin tức', path: '/tin-tuc' },
  { label: 'Giới thiệu', path: '/gioi-thieu' },
]

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="bg-primary text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-caption sm:px-8">
          <span className="tracking-wide">Tổng công ty Đường sắt Việt Nam</span>
          <span className="hidden text-primary-100 sm:inline">Cổng thông tin công khai</span>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center gap-8 px-6 py-3 sm:px-8">
          <Link to="/" className="flex flex-shrink-0 items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-primary text-white">
              <Landmark size={19} strokeWidth={2} />
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-body font-semibold text-text-primary">Hệ thống Quản lý KHCN</p>
              <p className="truncate text-caption text-text-muted">Tổng công ty Đường sắt Việt Nam</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {publicNavItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `border-b-2 px-3 py-5 text-body-sm font-medium transition-colors ${
                    isActive
                      ? 'border-primary text-primary'
                      : 'border-transparent text-text-secondary hover:text-text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/login"
            className="ml-auto flex flex-shrink-0 items-center gap-1.5 rounded px-2.5 py-1.5 text-body-sm font-medium text-text-secondary transition-colors hover:bg-background hover:text-primary"
          >
            <LogIn size={16} strokeWidth={2} />
            <span>Đăng nhập nội bộ</span>
          </Link>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto border-t border-border px-4 py-1.5 md:hidden">
          {publicNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex-shrink-0 rounded px-2.5 py-1.5 text-body-sm font-medium transition-colors ${
                  isActive ? 'bg-primary-light text-primary' : 'text-text-secondary'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <Footer />
    </div>
  )
}
```

- [ ] **Step 2: Add `PublicRoute` to `App.tsx`**

Below the existing `PrivateRoute` function:

```tsx
function PublicRoute({ children }: { children: React.ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>
}
```

Add the import:

```tsx
import { PublicLayout } from '@/components/PublicLayout'
```

- [ ] **Step 3: Type-check**

Run: `cd frontend && npm run type-check`
Expected: No errors (`PublicRoute` is defined but not yet used in a `<Route>` — that's fine, TS won't flag an unused local function that's exported-adjacent; if a lint rule flags "declared but not used," proceed to Task 4 in the same sitting since it's the very next task that consumes it — do not leave this uncommitted alone if the linter blocks the build).

- [ ] **Step 4: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add frontend/src/components/PublicLayout.tsx frontend/src/App.tsx
git commit -m "feat: add PublicLayout shell and PublicRoute wrapper"
```

---

### Task 4: Frontend — public Homepage

**Files:**
- Create: `frontend/src/pages/Public/HomePage.tsx`
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: `baiVietService.getAll()` from `@/services/api` → `AxiosResponse<BaiVietListDto[]>`; `BaiVietListDto` from `@/types/api` (fields: `id`, `tieuDe`, `tomTat`, `danhMucTen`, `trangThai`, `ngayDang`).
- Produces: `HomePage` exported component, mounted at `/`.

- [ ] **Step 1: Create `frontend/src/pages/Public/HomePage.tsx`**

```tsx
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { baiVietService } from '@/services/api'
import { LoadingState, ErrorState, EmptyState } from '@/components/ui'
import { Newspaper } from 'lucide-react'

export function HomePage() {
  const { data: articles, isLoading, isError } = useQuery({
    queryKey: ['public-bai-viet-latest'],
    queryFn: () => baiVietService.getAll(),
    select: (res) => res.data.slice(0, 4),
  })

  return (
    <div>
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-8 py-12">
          <p className="text-label uppercase tracking-wide text-primary">Cổng thông tin công khai</p>
          <h1 className="mt-2 text-display text-text-primary sm:text-hero sm:leading-[1.15]">
            Hệ thống Quản lý Khoa học &amp; Công nghệ
          </h1>
          <p className="mt-3 max-w-2xl text-body text-text-secondary">
            Thông tin về hoạt động khoa học, công nghệ và các nhiệm vụ nghiên cứu của Tổng công ty Đường sắt Việt Nam.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-10 px-8 py-10">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-h2 text-text-primary">Tin tức mới nhất</h2>
            <Link to="/tin-tuc" className="text-body-sm font-medium text-primary hover:underline">
              Xem tất cả →
            </Link>
          </div>

          {isLoading ? (
            <LoadingState />
          ) : isError ? (
            <ErrorState message="Không thể tải tin tức." />
          ) : !articles || articles.length === 0 ? (
            <EmptyState icon={Newspaper} title="Chưa có tin tức nào được đăng" />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {articles.map((a) => (
                <Link key={a.id} to={`/tin-tuc/${a.id}`} className="card p-4 transition-colors hover:border-primary">
                  <p className="text-caption font-medium uppercase tracking-wide text-primary">
                    {a.danhMucTen ?? 'Tin tức'}
                  </p>
                  <h3 className="mt-1 text-h3 text-text-primary">{a.tieuDe}</h3>
                  <p className="mt-2 line-clamp-2 text-body-sm text-text-secondary">{a.tomTat}</p>
                  {a.ngayDang && (
                    <p className="mt-2 text-caption text-text-muted">
                      {new Date(a.ngayDang).toLocaleDateString('vi-VN')}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Wire `/` to render the Homepage in `App.tsx`**

Replace:

```tsx
      <Route path="/" element={<Navigate to="/dashboard" />} />
```

with:

```tsx
      <Route
        path="/"
        element={
          <PublicRoute>
            <HomePage />
          </PublicRoute>
        }
      />
```

Add the import:

```tsx
import { HomePage } from '@/pages/Public/HomePage'
```

- [ ] **Step 3: Type-check and build**

Run: `cd frontend && npm run type-check && npm run build`
Expected: No errors.

- [ ] **Step 4: Real anonymous verification through the dev proxy**

With the backend running (Task 1 already made `GET /api/bai-viet` anonymous) and `npm run dev` running:

```bash
curl -s http://localhost:5173/api/bai-viet | jq 'length'
```

Expected: returns the count of currently `DA_DANG` articles with no `Authorization` header sent — confirms the proxy path a real anonymous browser visitor uses actually works end-to-end, not just a direct backend call.

- [ ] **Step 5: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add frontend/src/pages/Public/HomePage.tsx frontend/src/App.tsx
git commit -m "feat: public homepage with real news teaser section"
```

---

### Task 5: Frontend — public News list, detail, and About placeholder

**Files:**
- Create: `frontend/src/pages/Public/NewsListPage.tsx`
- Create: `frontend/src/pages/Public/NewsDetailPage.tsx`
- Create: `frontend/src/pages/Public/AboutPage.tsx`
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: `baiVietService.getAll(danhMucId?, status?)`, `baiVietService.getById(id)`, `baiVietService.getCategories()` from `@/services/api`; `BaiVietListDto`, `BaiVietDto`, `DanhMucBaiVietDto` from `@/types/api`.
- Produces: `PublicNewsListPage`, `PublicNewsDetailPage`, `AboutPage` exported components, mounted at `/tin-tuc`, `/tin-tuc/:id`, `/gioi-thieu`.

- [ ] **Step 1: Create `frontend/src/pages/Public/NewsListPage.tsx`**

```tsx
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { baiVietService } from '@/services/api'
import { LoadingState, ErrorState, EmptyState, PageHeader } from '@/components/ui'
import { Newspaper } from 'lucide-react'

export function PublicNewsListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const danhMucId = searchParams.get('danhMucId') ? Number(searchParams.get('danhMucId')) : undefined

  const { data: categories = [] } = useQuery({
    queryKey: ['public-bai-viet-danh-muc'],
    queryFn: () => baiVietService.getCategories(),
    select: (res) => res.data,
  })

  const { data: articles, isLoading, isError } = useQuery({
    queryKey: ['public-bai-viet', danhMucId],
    queryFn: () => baiVietService.getAll(danhMucId),
    select: (res) => res.data,
  })

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader title="Tin tức" description="Thông tin hoạt động khoa học, công nghệ của đơn vị" />

      <div className="flex flex-col gap-8 md:flex-row">
        <aside className="w-full flex-shrink-0 md:w-48">
          <p className="mb-2 text-label uppercase tracking-wide text-text-muted">Danh mục</p>
          <nav className="space-y-0.5">
            <button
              onClick={() => setSearchParams({})}
              className={`block w-full rounded px-2.5 py-2 text-left text-body-sm font-medium transition-colors ${
                !danhMucId ? 'bg-primary-light text-primary' : 'text-text-secondary hover:bg-background'
              }`}
            >
              Tất cả
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSearchParams({ danhMucId: String(c.id) })}
                className={`block w-full rounded px-2.5 py-2 text-left text-body-sm font-medium transition-colors ${
                  danhMucId === c.id ? 'bg-primary-light text-primary' : 'text-text-secondary hover:bg-background'
                }`}
              >
                {c.ten}
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          {isLoading ? (
            <LoadingState />
          ) : isError ? (
            <ErrorState message="Không thể tải tin tức." />
          ) : !articles || articles.length === 0 ? (
            <EmptyState icon={Newspaper} title="Chưa có tin tức nào" />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {articles.map((a) => (
                <Link key={a.id} to={`/tin-tuc/${a.id}`} className="card p-4 transition-colors hover:border-primary">
                  <p className="text-caption font-medium uppercase tracking-wide text-primary">
                    {a.danhMucTen ?? 'Tin tức'}
                  </p>
                  <h3 className="mt-1 text-h3 text-text-primary">{a.tieuDe}</h3>
                  <p className="mt-2 line-clamp-2 text-body-sm text-text-secondary">{a.tomTat}</p>
                  {a.ngayDang && (
                    <p className="mt-2 text-caption text-text-muted">
                      {new Date(a.ngayDang).toLocaleDateString('vi-VN')}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `frontend/src/pages/Public/NewsDetailPage.tsx`**

```tsx
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { baiVietService } from '@/services/api'
import type { BaiVietDto } from '@/types/api'
import { LoadingState, ErrorState } from '@/components/ui'

export function PublicNewsDetailPage() {
  const { id } = useParams<{ id: string }>()

  const { data: article, isLoading, error } = useQuery<BaiVietDto>({
    queryKey: ['public-bai-viet', id],
    queryFn: async () => (await baiVietService.getById(Number(id))).data,
  })

  if (isLoading)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <LoadingState />
      </div>
    )

  if (error || !article)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <ErrorState message="Không tìm thấy bài viết hoặc bài viết chưa được đăng." />
        <Link to="/tin-tuc" className="mt-4 inline-block text-body-sm font-medium text-primary hover:underline">
          ← Quay lại danh sách tin tức
        </Link>
      </div>
    )

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <Link to="/tin-tuc" className="mb-4 inline-block text-body-sm font-medium text-primary hover:underline">
        ← Danh sách tin tức
      </Link>

      <p className="text-caption font-medium uppercase tracking-wide text-primary">
        {article.danhMucTen ?? 'Tin tức'}
      </p>
      <h1 className="mt-2 text-display text-text-primary">{article.tieuDe}</h1>
      {article.ngayDang && (
        <p className="mt-2 text-body-sm text-text-muted">
          Đăng ngày {new Date(article.ngayDang).toLocaleDateString('vi-VN')}
        </p>
      )}

      <div className="mt-6 border-t border-border pt-6">
        <p className="text-body font-medium text-text-secondary">{article.tomTat}</p>
        <p className="mt-4 whitespace-pre-line text-body text-text-primary">{article.noiDung}</p>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create `frontend/src/pages/Public/AboutPage.tsx`**

```tsx
export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-8 py-12">
      <h1 className="text-display text-text-primary">Giới thiệu</h1>
      <p className="mt-4 text-body text-text-secondary">Nội dung giới thiệu đang được cập nhật.</p>
    </div>
  )
}
```

- [ ] **Step 4: Wire routes in `App.tsx`**

Add after the `/` route:

```tsx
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
        path="/gioi-thieu"
        element={
          <PublicRoute>
            <AboutPage />
          </PublicRoute>
        }
      />
```

Add imports:

```tsx
import { PublicNewsListPage } from '@/pages/Public/NewsListPage'
import { PublicNewsDetailPage } from '@/pages/Public/NewsDetailPage'
import { AboutPage } from '@/pages/Public/AboutPage'
```

- [ ] **Step 5: Type-check and build**

Run: `cd frontend && npm run type-check && npm run build`
Expected: No errors.

- [ ] **Step 6: Real anonymous E2E through the dev proxy**

With backend and `npm run dev` both running, using the article ID(s) created in Task 1 Step 5:

```bash
curl -s http://localhost:5173/api/bai-viet/$ID | jq '.tieuDe, .trangThai'      # published article: 200, correct data
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5173/api/bai-viet/$ID2  # rejected article: 404
curl -s http://localhost:5173/api/bai-viet/danh-muc | jq 'length'              # categories load anonymously
```

Then open `http://localhost:5173/` in a way you can confirm via curl (`curl -s http://localhost:5173/ | grep -o '<title>[^<]*'` at minimum, to confirm the SPA shell serves) — and explicitly state: "Visual verification requires user/browser review" per the established caveat, since no real browser/screenshot tool is available in this environment.

- [ ] **Step 7: Regression check — confirm the internal admin system still works**

```bash
curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"username":"staff","password":"<seeded-password>"}' | jq '.token != null'
```

Log in via the browser is the user's own check, but at minimum confirm login still issues a token, and manually click through `/quan-tri/tin-tuc`, `/dashboard`, `/van-ban`, `/nhiem-vu` while authenticated to confirm nothing in `Layout.tsx`/`App.tsx`'s edits broke the internal routes (only nav array and route table changed — same components, same guards).

- [ ] **Step 8: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add frontend/src/pages/Public/NewsListPage.tsx frontend/src/pages/Public/NewsDetailPage.tsx frontend/src/pages/Public/AboutPage.tsx frontend/src/App.tsx
git commit -m "feat: public news list/detail pages and About placeholder"
```

---

## Self-Review

**Spec coverage:**
- §2 Routing & shell → Task 3 (`PublicLayout`/`PublicRoute`), Task 4/5 (`/` and `/tin-tuc*` wired as public).
- §3 Backend changes → Task 1 (single `[Authorize]` removal, mutating actions untouched).
- §4 Public API surface → Task 1 (no new endpoints, existing 3 GET actions now anonymous).
- §5 Homepage composition → Task 4.
- §6 Public News pages → Task 5.
- §7.1 Lifecycle E2E → Task 1 Step 5 (curl-based, since no integration-test harness exists yet — matches the session's established verification convention).
- §7.2 Unit test gap → Task 1 Steps 1-2 (`GetByIdAsync` anonymous-visibility tests added).
- §7.3 Frontend verification → Task 4 Step 4, Task 5 Steps 5-7.
- §9 A1 (About placeholder) → Task 5 Step 3.
- §9 A2 (text-only cards) → Task 4/5 (no image field used).
- §9 A3 (edit-while-published via reject→resubmit→re-approve) → Task 1 Step 5, item 5.
- Route-conflict resolution (moving internal News to `/quan-tri/tin-tuc`, confirmed via AskUserQuestion after the spec was written) → Task 2, addressed as a plan-level addendum since it postdates the committed spec.

**Placeholder scan:** No TBD/TODO/"add appropriate" phrasing; every step has literal file paths and full code blocks.

**Type consistency:** `BaiVietListDto`/`BaiVietDto`/`DanhMucBaiVietDto` field names (`tieuDe`, `tomTat`, `danhMucTen`, `trangThai`, `ngayDang`, `noiDung`, `ten`) used consistently across Task 4 and Task 5 match `frontend/src/types/api.ts` exactly. `baiVietService` method signatures (`getAll(danhMucId?, status?)`, `getById(id)`, `getCategories()`) used consistently match `frontend/src/services/api.ts:124-127` exactly. Component export names (`AdminNewsListPage`, `AdminNewsDetailPage`, `AdminNewsCreatePage`, `PublicLayout`, `PublicRoute`, `HomePage`, `PublicNewsListPage`, `PublicNewsDetailPage`, `AboutPage`) are each defined once and referenced identically in their corresponding `App.tsx` edit steps.

No gaps found requiring new tasks.

---

**Plan complete and saved to `docs/superpowers/plans/2026-08-15-public-site-phase1.md`.**
