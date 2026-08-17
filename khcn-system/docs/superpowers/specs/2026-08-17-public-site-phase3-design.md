# Public User Site — Phase 3 (Calendar): Design Specification

**Status:** Approved by user, formal spec for review before implementation planning
**Date:** 2026-08-17
**Supersedes/extends:** `2026-08-17-public-site-phase2-design.md` (Phase 3 is the third slice — Work Calendar / `SuKien`)

## 0. Goal

Extend the public, unauthenticated website with a read-only Work Calendar section, sharing the exact same ASP.NET Core backend and MySQL database as the existing internal/admin system — no second calendar system, no new visibility field, no mock data.

## 1. Scope

**In scope for Phase 3:**
- Backend: `SuKienController`'s `GetEvents`/`GetById` become reachable without authentication.
- Frontend: move the internal Calendar page to `/quan-tri/lich-cong-tac` (route-conflict resolution, same pattern as News/Documents).
- Frontend: public `/lich-cong-tac` page — chronological list/schedule, read-only, real data only.

**Explicitly out of scope for Phase 3:**
- Policy Q&A, Media, Search public pages.
- Any change to `CauHoiChinhSachService`/`MediaService` visibility logic.
- Any change to `Layout.tsx`'s other nav items, `AdminLayout.tsx`'s existing tabs beyond adding one, or any other existing internal route.
- Any new visibility/status field on `SuKien` (none exists; not being added).
- Any change to `SuKien`'s `PhongBan`/`NguoiTao` relationships.
- Recurring events, reminders, per-event detail page — none of these exist today and none are being added (see §2).
- Edit/Delete UI on the internal admin Calendar page — none exists today (only Create); not part of this phase to add.

## 2. Ground truth (confirmed by direct code inspection)

- `SuKien` entity (`backend/src/Domain/Entities/SuKien.cs`): `TieuDe`, `MoTa?`, `ThoiGianBatDau`, `ThoiGianKetThuc`, `CaNgay` (bool, "all day" — present but effectively unused by the current UI), `DiaDiem?`, `PhongBanId?` (nullable), `NguoiTaoId` (required) with `PhongBan?`/`NguoiTao?` navigation properties.
- **Confirmed: no visibility concept exists at all.** No `TrangThai`, no `CongKhai`/`IsPublic` boolean, nothing. This is a step further than Phase 2's finding (VanBan at least had an approval-status field to reuse) — Calendar has no field of any kind to distinguish public from internal.
- `PhongBanId` is stored purely as a descriptive/organizational tag (`PhongBanTen` shown in the DTO) — **never used as an access-control scope anywhere** in `SuKienService`. Any authenticated user already sees every event regardless of department.
- **No `DangUy`/`ChiBo` relationship exists** — confirmed via grep across the entity, DbContext, and DTOs. `SuKien` has no connection to the Party Cell module at all.
- `ISuKienService`: `GetEventsAsync(DateTime from, DateTime to, long? phongBanId)` is the only list query (date-range based, optionally filtered by department — no pagination, no role/visibility filtering). `GetByIdAsync(long id)` similarly has no filtering beyond `!IsDeleted`. `CreateAsync`/`UpdateAsync` only validate `ThoiGianKetThuc > ThoiGianBatDau`. `DeleteAsync` is a soft-delete.
- `SuKienController` (`api/su-kien`): class-level `[Authorize]` (any authenticated user, any role); `Create`/`Update`/`Delete` require `MANAGER,ADMIN`; `GetEvents`/`GetById` have no additional role restriction beyond the class-level attribute.
- `SuKien` is in `AuditedEntityTypes` (CreatedBy/UpdatedBy audit logging already active) — unaffected by this phase.
- No recurring-event fields, no reminder/notification fields, no per-event detail route anywhere in the current system.
- Internal frontend: `frontend/src/pages/Calendar/CalendarPage.tsx` — a month-grid view querying `suKienService.getEvents(monthStart, monthEnd)` per visible month, with only Create implemented (no Edit/Delete UI despite backend support), plus a flat "events this month" list below the grid. Single top-level route `/lich-cong-tac`, `PrivateRoute`-wrapped, no create/detail sub-paths — unlike News/Documents, this is only one route to relocate, not three.

## 3. Public visibility rule (explicit decision, not invented)

**Decision (confirmed by user):** since no existing field or rule distinguishes public from internal events, and inventing one is explicitly disallowed, anonymous callers see **exactly the same non-deleted events that authenticated users already see today** — zero new filtering logic, zero new fields. This is a direct extension of the same reasoning Phase 2 used for VanBan's authenticated-caller behavior, taken one step further because there is no field to gate anonymous access on at all.

Consequence: `ISuKienService`'s method signatures do **not** change in this phase (no `includeUnpublished` parameter needed, unlike Phase 1/2) — the only backend change is removing the controller's class-level `[Authorize]` so `GetEvents`/`GetById` become anonymously reachable, while `Create`/`Update`/`Delete` keep their exact existing `[Authorize(Roles = "MANAGER,ADMIN")]` attributes untouched.

## 4. Backend changes

`SuKienController`:
- Remove the class-level `[Authorize]`.
- `GetEvents`, `GetById`: no code change needed beyond the attribute removal — they already have no per-action `[Authorize]`, so removing the class-level one makes them anonymously reachable exactly as-is.
- `Create`, `Update`, `Delete`: keep their existing `[Authorize(Roles = "MANAGER,ADMIN")]` attributes byte-for-byte unchanged.

| Action | Auth after this change | Reasoning |
|---|---|---|
| `GetEvents` | none (public) | No visibility field exists; anonymous sees exactly what authenticated users see today (§3) |
| `GetById` | none (public) | Same reasoning; returns 404 for a non-existent/soft-deleted event, same as today |
| `Create` | `MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `Update` | `MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `Delete` | `MANAGER,ADMIN` (unchanged) | own attribute, untouched |

No changes to `SuKien` entity, DTOs, `ISuKienService`'s signatures, or the database — this is the smallest possible backend change across all three phases so far, since there is no visibility logic to add.

## 5. Frontend — route relocation

Same pattern as Phase 1 (News) and Phase 2 (Documents), simplified since Calendar has only one existing route to move:
- Move `pages/Calendar/CalendarPage.tsx` to `pages/Admin/Calendar/CalendarPage.tsx`, renamed `AdminCalendarPage`, with its internal `suKienService` calls unchanged (it has no internal navigation to other `/lich-cong-tac*` sub-paths to update, since none exist).
- Add a 6th `AdminLayout.tsx` sub-nav tab: "Lịch công tác" → `/quan-tri/lich-cong-tac`.
- `App.tsx`: remove the single top-level `/lich-cong-tac` `PrivateRoute` entry, add the matching nested route under `/quan-tri`.
- Remove the "Lịch công tác" entry from `Layout.tsx`'s internal top-nav `navItems` (same as Phase 1/2's precedent for News/Documents, since the "Quản trị" nav item already covers it via the new sub-nav tab).

## 6. Frontend — public Calendar page

- **`/lich-cong-tac`**: chronological list/schedule, grouped by date (e.g. "Tháng 8, 2026" section headers, individual event rows within), showing Tiêu đề, Thời gian bắt đầu/kết thúc (or "Cả ngày" when `caNgay` is true), Địa điểm, and department (Phòng ban, when present — purely descriptive, not a filter gate). Sourced from `suKienService.getEvents(from, to)` with a real date range (from today forward through a reasonable window — the plan will pick a concrete range, e.g. the next 3 months, backed by what the existing date-range query already supports; no invented pagination). Loading/empty/error states required. No create/edit/delete UI — read-only, matching the News/Documents public-page precedent.
- No separate detail page/route (§1 — none of the existing data justifies one; all fields already fit in a compact list row, and no per-event detail route exists anywhere in the current system to mirror).

## 7. Testing plan

### 7.1 Backend — unit tests

Existing `SuKienService`/controller test coverage (if any — check `backend/tests/KHCN.UnitTests/Services/` for a `SuKienServiceTests.cs`) is unaffected since no service-layer signature changed. Add controller-reachability confirmation only if a controller-level test pattern already exists elsewhere in the suite; otherwise this is fully covered by the real E2E in §7.2 (matching the minimal nature of this phase's backend change).

### 7.2 Backend — real E2E (curl-based, matching Phase 1/2's established convention)

1. Create an event (as MANAGER or ADMIN — the only roles allowed) with real field values. Anonymous `GET /api/su-kien?from=...&to=...` (covering the event's date) includes it; anonymous `GET /api/su-kien/{id}` returns it with correct content.
2. Confirm a **different, non-`MANAGER`/`ADMIN`** authenticated role (e.g. STAFF) still cannot create/update/delete (403), proving internal authorization is unchanged.
3. Confirm anonymous mutation attempts return 401.
4. Update the event (as MANAGER/ADMIN) with changed field values. Anonymous re-fetch (`GET /api/su-kien/{id}`) reflects the updated content — proving "Admin updates event → MySQL → Public API → User Site refresh → updated event appears."
5. Confirm the date-range query genuinely excludes events outside the requested window (anonymous `GET` with a `from`/`to` range that excludes the created event's dates returns it absent) — this isn't a new visibility rule, just confirming the existing date-range filter behaves identically for anonymous callers as it does for authenticated ones.

### 7.3 Frontend

- `npm run type-check`, `npm run build`.
- Real E2E against the running dev server: anonymous `curl` (no `Authorization` header) through the actual Vite proxy for `/lich-cong-tac`'s data source.
- Visual verification caveat carried forward explicitly: no real browser/screenshot tool exists in this environment. Structural/compiled-output and data-flow verification will be performed and reported as such; actual visual/responsive review remains the user's to perform.

## 8. Non-goals (explicit, to prevent scope creep)

- No new visibility/status field on `SuKien`.
- No department-based or role-based access scoping (confirmed not to exist today; not being added).
- No recurring events, reminders, or per-event detail page.
- No Edit/Delete UI added to the internal admin Calendar page (out of this phase's scope; only Create exists today).
- No pagination work beyond the existing date-range query mechanism.
- No Policy Q&A, Media, or Search work.

## 9. Assumption log

| # | Assumption | Reason |
|---|---|---|
| A1 | Anonymous visibility = exactly what authenticated users see today (no filtering at all) | User's explicit decision: since no visibility field or rule exists in the current schema, inventing one would violate the "do not invent new business rules" constraint; mirroring current authenticated behavior is the only zero-invention option |
| A2 | Public presentation is a chronological list/schedule, not a month-grid calendar | User's explicit decision: matches the News/Documents public-page pattern already shipped, is simpler to make genuinely responsive than a full calendar grid |
| A3 | No separate public detail page/route | No existing per-event detail route to mirror, and the full DTO already fits compactly within a list row — adding one would be new UI surface not justified by the existing business model, per the plan's own instruction to add a detail route "only if the existing business model actually requires one" |

---

**Next step:** review this spec, especially §3 (the public visibility decision — the most consequential choice in this phase since there is no existing field to reuse) and §6 (the list/schedule presentation). Once approved, I'll write the implementation plan.
