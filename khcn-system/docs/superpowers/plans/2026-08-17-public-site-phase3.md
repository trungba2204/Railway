# Public User Site — Phase 3 (Calendar) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend the public site with a read-only Work Calendar section, reusing the existing `SuKien` model/service/database exactly as-is — the smallest backend change across all three phases so far, since `SuKien` has no visibility field to add filtering logic for.

**Architecture:** Backend: remove `SuKienController`'s class-level `[Authorize]` only — `GetEvents`/`GetById` have no per-action attribute, so they become anonymously reachable with zero other code change; `Create`/`Update`/`Delete` keep their exact `[Authorize(Roles = "MANAGER,ADMIN")]` attributes. Frontend: move the internal Calendar page to `/quan-tri/lich-cong-tac`, then add a public `/lich-cong-tac` page rendering a chronological list/schedule (not a month-grid) sourced from the same `suKienService.getEvents(from, to)` call the internal page already uses.

**Tech Stack:** ASP.NET Core 8, EF Core + Pomelo MySQL, xUnit; React 18 + TypeScript + Vite, React Router, TanStack Query, Tailwind.

**Spec:** `khcn-system/docs/superpowers/specs/2026-08-17-public-site-phase3-design.md`

## Global Constraints

- No new visibility/status field on `SuKien` — anonymous sees exactly what authenticated users already see (§3 of the spec).
- No new database tables, columns, or migrations.
- `Create`/`Update`/`Delete` keep their exact current `[Authorize(Roles = "MANAGER,ADMIN")]` attributes, byte-for-byte unchanged.
- No department/role-based access scoping invented — `PhongBanId` remains purely descriptive.
- No recurring events, reminders, or per-event detail page/route.
- No Edit/Delete UI added to the internal admin Calendar page (only Create exists today; not in scope to add).
- No Policy Q&A, Media, or Search work in this phase.
- Do not modify Phase 1 or Phase 2 code except where this task's own file list requires it (e.g. `Layout.tsx`, `AdminLayout.tsx`, `App.tsx` — the same shared files those phases already touched).

---

### Task 1: Backend — make Calendar reads public

**Files:**
- Modify: `backend/src/API/Controllers/SuKienController.cs`

**Interfaces:**
- Consumes: nothing new — `ISuKienService`'s existing signatures (`GetEventsAsync(DateTime, DateTime, long?)`, `GetByIdAsync(long)`) are unchanged.
- Produces: nothing new — no new methods, no new DTOs.

- [ ] **Step 1: Remove the class-level `[Authorize]`**

In `backend/src/API/Controllers/SuKienController.cs`:

```csharp
[ApiController]
[Route("api/su-kien")]
public class SuKienController : ControllerBase
```

(Delete the `[Authorize]` line that currently sits between the `[Route]` and class declaration. `GetEvents` and `GetById` have no action-level `[Authorize]` of their own today, so no further code change is needed for them. `Create`, `Update`, `Delete` keep their own `[Authorize(Roles = "MANAGER,ADMIN")]` attributes exactly as they are — do not touch those three methods at all.)

- [ ] **Step 2: Build**

Run: `cd backend && dotnet build`
Expected: 0 errors.

- [ ] **Step 3: Run the full backend test suite**

Run: `cd backend && dotnet test`
Expected: all tests pass (should match Phase 2's final count of 38, since this task adds no new test file — no service-layer logic changed to test), zero regressions.

- [ ] **Step 4: Real E2E verification against the running backend**

With the backend running (`dotnet run` from `backend/src/API`), using real seeded credentials from `database/seed.sql` (need a MANAGER or ADMIN account, and a non-MANAGER/ADMIN account such as STAFF, for the negative-authorization check):

```bash
TOKEN_ADMIN=$(curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"username":"<admin-username>","password":"<admin-password>"}' | jq -r .token)
TOKEN_STAFF=$(curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"username":"staff.httqt","password":"staff123"}' | jq -r .token)

# Create event as ADMIN
ID=$(curl -s -X POST http://localhost:5000/api/su-kien -H "Authorization: Bearer $TOKEN_ADMIN" -H "Content-Type: application/json" \
  -d '{"tieuDe":"Phase 3 test event","moTa":"E2E test","thoiGianBatDau":"2026-09-01T09:00:00","thoiGianKetThuc":"2026-09-01T10:00:00","caNgay":false,"diaDiem":"Phòng họp A"}' | jq -r .id)
echo "Created id=$ID"

# Anonymous GET (no auth header) sees it -- no visibility field exists, so this should already work
curl -s "http://localhost:5000/api/su-kien?from=2026-09-01T00:00:00&to=2026-09-02T00:00:00" | jq --arg id "$ID" '[.[] | select(.id == ($id|tonumber))] | length'  # expect 1
curl -s http://localhost:5000/api/su-kien/$ID | jq '.tieuDe, .diaDiem'   # expect "Phase 3 test event", "Phòng họp A"

# STAFF (wrong role) cannot mutate -- proves internal authorization unchanged
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:5000/api/su-kien -H "Authorization: Bearer $TOKEN_STAFF" -H "Content-Type: application/json" -d '{}'  # expect 403

# Anonymous cannot mutate
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:5000/api/su-kien -H "Content-Type: application/json" -d '{}'  # expect 401

# Update as ADMIN, confirm anonymous sees the change
curl -s -X PUT http://localhost:5000/api/su-kien/$ID -H "Authorization: Bearer $TOKEN_ADMIN" -H "Content-Type: application/json" \
  -d '{"tieuDe":"Phase 3 test event UPDATED","moTa":"E2E test","thoiGianBatDau":"2026-09-01T09:00:00","thoiGianKetThuc":"2026-09-01T10:00:00","caNgay":false,"diaDiem":"Phòng họp B"}' > /dev/null
curl -s http://localhost:5000/api/su-kien/$ID | jq '.tieuDe, .diaDiem'   # expect "Phase 3 test event UPDATED", "Phòng họp B"

# Date-range filter still works correctly for anonymous callers (event excluded when range doesn't cover it)
curl -s "http://localhost:5000/api/su-kien?from=2026-01-01T00:00:00&to=2026-01-02T00:00:00" | jq --arg id "$ID" '[.[] | select(.id == ($id|tonumber))] | length'  # expect 0
```

Report each assertion's actual result.

- [ ] **Step 5: Inspect `git diff`**

Confirm the diff is exactly one line removed (the class-level `[Authorize]`) and nothing else in the file changed — `Create`/`Update`/`Delete` bodies and attributes must be byte-identical to before.

- [ ] **Step 6: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add backend/src/API/Controllers/SuKienController.cs
git commit -m "feat: make SuKien read endpoints public (no visibility field exists; mirrors authenticated behavior)"
```

---

### Task 2: Frontend — relocate internal Calendar page under `/quan-tri/lich-cong-tac`

**Files:**
- Create: `frontend/src/pages/Admin/Calendar/CalendarPage.tsx` (moved from `frontend/src/pages/Calendar/CalendarPage.tsx`, renamed `AdminCalendarPage`)
- Delete: `frontend/src/pages/Calendar/CalendarPage.tsx`
- Modify: `frontend/src/pages/Admin/AdminLayout.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/components/Layout.tsx`

**Interfaces:**
- Consumes: existing `suKienService` from `@/services/api` (unchanged).
- Produces: `AdminCalendarPage`, mounted at `/quan-tri/lich-cong-tac`.

- [ ] **Step 1: Create `frontend/src/pages/Admin/Calendar/CalendarPage.tsx`**

Copy `frontend/src/pages/Calendar/CalendarPage.tsx` verbatim, renaming the exported function `CalendarPage` → `AdminCalendarPage`. No internal path references need updating — this page has no `navigate()`/`BackLink`/`<Route>` calls to any `/lich-cong-tac*` sub-path (unlike News/Documents, Calendar never had create/detail sub-routes; Create is a modal, not a separate page). Strip the outer `<div className="mx-auto max-w-6xl px-8 py-8">` wrapper down to its children, matching the `AdminUsersPage`/`AdminNewsListPage`/`AdminDocumentsListPage` pattern (`AdminLayout`'s own container supplies width/padding).

- [ ] **Step 2: Delete the old file**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git rm frontend/src/pages/Calendar/CalendarPage.tsx
```

- [ ] **Step 3: Add "Lịch công tác" to `AdminLayout.tsx`'s nav**

```tsx
import { NavLink, Outlet } from 'react-router-dom'
import { Users2, Building2, Landmark, Newspaper, FileText, CalendarDays } from 'lucide-react'

const adminNav = [
  { label: 'Tin tức', path: '/quan-tri/tin-tuc', icon: Newspaper },
  { label: 'Văn bản', path: '/quan-tri/van-ban', icon: FileText },
  { label: 'Lịch công tác', path: '/quan-tri/lich-cong-tac', icon: CalendarDays },
  { label: 'Người dùng', path: '/quan-tri/nguoi-dung', icon: Users2 },
  { label: 'Phòng ban', path: '/quan-tri/phong-ban', icon: Building2 },
  { label: 'Đảng ủy / Chi bộ', path: '/quan-tri/chi-bo', icon: Landmark },
]
```

(Rest of the file unchanged.)

- [ ] **Step 4: Update `App.tsx` routing**

Remove the single top-level route block:

```tsx
      <Route
        path="/lich-cong-tac"
        element={
          <PrivateRoute>
            <CalendarPage />
          </PrivateRoute>
        }
      />
```

Replace the import:

```tsx
import { CalendarPage } from '@/pages/Calendar/CalendarPage'
```

with:

```tsx
import { AdminCalendarPage } from '@/pages/Admin/Calendar/CalendarPage'
```

Add a nested route under the existing `/quan-tri` block (alongside `tin-tuc`/`van-ban`/`nguoi-dung`/`phong-ban`/`chi-bo`):

```tsx
        <Route path="lich-cong-tac" element={<AdminCalendarPage />} />
```

- [ ] **Step 5: Remove "Lịch công tác" from `Layout.tsx`'s internal top-nav**

In `frontend/src/components/Layout.tsx`, remove this line from `navItems`:

```tsx
  { label: 'Lịch công tác', path: '/lich-cong-tac', icon: CalendarDays },
```

Remove the now-unused `CalendarDays` import from the lucide-react import line if it's not used elsewhere in the file (check first — grep the file for other `CalendarDays` usages before removing the import).

- [ ] **Step 6: Type-check and build**

Run: `cd frontend && npm run type-check && npm run build`
Expected: 0 errors. Grep to confirm no leftover references: `grep -rn "pages/Calendar/CalendarPage" frontend/src` should return nothing outside `Admin/Calendar/`.

- [ ] **Step 7: Functional verification through the dev proxy**

With backend and `npm run dev` running, log in as a MANAGER/ADMIN user (real seeded credentials), confirm via curl through the `:5173` proxy that `/api/su-kien` (authenticated, with a real date range) still returns the expected data shape the moved `AdminCalendarPage` consumes, and confirm the old top-level `/lich-cong-tac` route no longer has a matching entry in `App.tsx`'s route table (read the file directly to confirm — full browser click-through is not available in this environment, state that explicitly).

- [ ] **Step 8: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add frontend/src/pages/Admin/Calendar frontend/src/pages/Admin/AdminLayout.tsx frontend/src/App.tsx frontend/src/components/Layout.tsx
git commit -m "refactor: move internal Calendar management under /quan-tri/lich-cong-tac"
```

---

### Task 3: Frontend — public Calendar page (chronological list/schedule)

**Files:**
- Create: `frontend/src/pages/Public/CalendarPage.tsx`
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: `suKienService.getEvents(from: string, to: string, phongBanId?: number)` from `@/services/api` (unchanged signature — call with no `phongBanId`, matching the "no access-control scoping" decision), `SuKienDto` from `@/types/api` (unchanged: `id, tieuDe, moTa, thoiGianBatDau, thoiGianKetThuc, caNgay, diaDiem, phongBanId, phongBanTen, nguoiTaoId, nguoiTaoHoTen`).
- Produces: `PublicCalendarPage`, mounted at `/lich-cong-tac` via the existing `PublicRoute`.

- [ ] **Step 1: Create `frontend/src/pages/Public/CalendarPage.tsx`**

```tsx
import { useQuery } from '@tanstack/react-query'
import { suKienService } from '@/services/api'
import type { SuKienDto } from '@/types/api'
import { LoadingState, ErrorState, EmptyState, PageHeader } from '@/components/ui'
import { CalendarDays, MapPin } from 'lucide-react'

function groupByMonth(events: SuKienDto[]): [string, SuKienDto[]][] {
  const groups = new Map<string, SuKienDto[]>()
  for (const ev of events) {
    const d = new Date(ev.thoiGianBatDau)
    const key = d.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })
    groups.set(key, [...(groups.get(key) ?? []), ev])
  }
  return Array.from(groups.entries())
}

export function PublicCalendarPage() {
  const from = new Date()
  from.setHours(0, 0, 0, 0)
  const to = new Date(from)
  to.setMonth(to.getMonth() + 3)

  const { data: events, isLoading, isError } = useQuery({
    queryKey: ['public-su-kien', from.toISOString(), to.toISOString()],
    queryFn: () => suKienService.getEvents(from.toISOString(), to.toISOString()),
    select: (res) => res.data.sort((a, b) => new Date(a.thoiGianBatDau).getTime() - new Date(b.thoiGianBatDau).getTime()),
  })

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <PageHeader title="Lịch công tác" description="Sự kiện, lịch họp và hoạt động của đơn vị trong 3 tháng tới" />

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState message="Không thể tải lịch công tác." />
      ) : !events || events.length === 0 ? (
        <EmptyState icon={CalendarDays} title="Không có sự kiện nào sắp tới" />
      ) : (
        <div className="space-y-8">
          {groupByMonth(events).map(([month, monthEvents]) => (
            <section key={month}>
              <h2 className="mb-3 text-h3 capitalize text-text-primary">{month}</h2>
              <div className="space-y-2">
                {monthEvents.map((ev) => (
                  <div key={ev.id} className="card p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-body font-medium text-text-primary">{ev.tieuDe}</p>
                        {ev.moTa && <p className="mt-1 text-body-sm text-text-secondary">{ev.moTa}</p>}
                        <p className="mt-2 text-caption text-text-muted">
                          {ev.caNgay
                            ? new Date(ev.thoiGianBatDau).toLocaleDateString('vi-VN')
                            : new Date(ev.thoiGianBatDau).toLocaleString('vi-VN')}
                          {ev.diaDiem && (
                            <>
                              {' · '}
                              <MapPin size={12} className="inline" /> {ev.diaDiem}
                            </>
                          )}
                          {ev.phongBanTen && <> · {ev.phongBanTen}</>}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Wire `/lich-cong-tac` in `App.tsx`**

Add after the existing public routes (e.g. after `/van-ban/:id`):

```tsx
      <Route
        path="/lich-cong-tac"
        element={
          <PublicRoute>
            <PublicCalendarPage />
          </PublicRoute>
        }
      />
```

Add the import:

```tsx
import { PublicCalendarPage } from '@/pages/Public/CalendarPage'
```

- [ ] **Step 3: Type-check and build**

Run: `cd frontend && npm run type-check && npm run build`
Expected: 0 errors.

- [ ] **Step 4: Real anonymous E2E through the dev proxy**

Using the event ID created in Task 1 Step 4 (or a fresh one, dated within the next 3 months so it falls inside the public page's query window):

```bash
curl -s "http://localhost:5173/api/su-kien?from=$(date -u +%Y-%m-%dT00:00:00)&to=2026-12-01T00:00:00" | jq 'length'   # anonymous, real event count through the proxy
curl -s http://localhost:5173/api/su-kien/$ID | jq '.tieuDe'    # anonymous detail fetch matches what was created/updated in Task 1
```

- [ ] **Step 5: Full Phase 3 regression pass**

Run fresh: `cd backend && dotnet build && dotnet test` (confirm no drift), confirm `/quan-tri/lich-cong-tac` still resolves and the internal Calendar page's Create-event flow still works (authenticated MANAGER/ADMIN via curl), confirm mutating `/api/su-kien` endpoints still require auth and the correct role exactly as before.

- [ ] **Step 6: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add frontend/src/pages/Public/CalendarPage.tsx frontend/src/App.tsx
git commit -m "feat: public calendar page with real event data (chronological schedule view)"
```

---

## Self-Review

**Spec coverage:**
- §3 Public visibility decision (anonymous mirrors authenticated exactly, no invented field) → Task 1 (no service-layer change needed, confirmed by the plan's own reasoning).
- §4 Backend changes (single-line `[Authorize]` removal) → Task 1.
- §5 Route relocation → Task 2.
- §6 Public Calendar page (chronological list, no detail route) → Task 3.
- §7.2 Real E2E (create→visible, update→visible, role/auth checks, date-range correctness) → Task 1 Step 4, Task 3 Step 4.
- §7.3 Frontend verification → Task 2 Step 7, Task 3 Steps 3-5.
- §9 A1 (no invented visibility rule) → Task 1's minimal scope.
- §9 A2 (list/schedule, not month-grid) → Task 3's `PublicCalendarPage` design.
- §9 A3 (no detail page) → satisfied by omission; no detail route created anywhere in this plan.

**Placeholder scan:** No TBD/TODO/"add appropriate" phrasing; every step has literal file paths and full code blocks. `<admin-username>`/`<admin-password>` in Task 1 Step 4 is a deliberate placeholder for the executor to fill from `database/seed.sql` (the same convention Phase 1/2 plans used for credentials not yet known at plan-writing time — not a design placeholder).

**Type consistency:** `SuKienDto` field names (`tieuDe`, `moTa`, `thoiGianBatDau`, `thoiGianKetThuc`, `caNgay`, `diaDiem`, `phongBanTen`) used in Task 3 match `frontend/src/types/api.ts` exactly (unchanged — Phase 3 does not modify this DTO). `suKienService.getEvents(from, to, phongBanId?)` signature used identically to how the existing `AdminCalendarPage` (Task 2) already calls it. Component export names (`AdminCalendarPage`, `PublicCalendarPage`) each defined once and referenced identically in their `App.tsx` wiring steps.

No gaps found requiring new tasks.

---

**Plan complete and saved to `docs/superpowers/plans/2026-08-17-public-site-phase3.md`.**
