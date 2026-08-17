# Public User Site — Phase 4 (Policy Q&A): Specification

**Status:** Formal spec, Phase 4 of the public-site initiative (extends Phase 1 News, Phase 2 Documents, Phase 3 Calendar — all shipped and stable)
**Date:** 2026-08-17

## 1. Objective

Extend the public, unauthenticated website with a read-only Policy Q&A (`CauHoiChinhSach`) section, sharing the exact same ASP.NET Core backend and MySQL database as the existing internal/admin system — no second Q&A system, no new visibility field, no mock data, following the identical pattern already used for News/Documents/Calendar.

## 2. Scope

**In scope:**
- Backend: `CauHoiChinhSachController`'s `GetAll`/`GetById` become reachable without authentication.
- Backend: `Create` (ask) and `Delete` gain an explicit `[Authorize]` attribute (today they rely entirely on the controller's class-level `[Authorize]` for their authentication gate — removing that class-level attribute without adding this back would accidentally make asking/deleting anonymous, which is explicitly not intended).
- Frontend: move internal Policy Q&A management to `/quan-tri/hoi-dap-chinh-sach*` (route-conflict resolution, same pattern as News/Documents/Calendar).
- Frontend: public `/hoi-dap-chinh-sach` (list) and `/hoi-dap-chinh-sach/:id` (detail) — read-only, real data only.

**Out of scope:**
- Public "ask a question" or "submit an answer" UI — the public page is read-only, matching the News/Documents/Calendar precedent (public browses, only authenticated internal users mutate). This is a deliberate scope decision, not an oversight — see §15.
- Media, Search public pages (Search already exists as an internal feature and already queries `CauHoiChinhSach`; not modified here).
- Any new visibility/status field — `TrangThai` (`MO`/`DA_TRA_LOI`) is a workflow state, not a publication state, and no publication state exists or is being added.
- Any change to `Layout.tsx`'s other nav items, `AdminLayout.tsx`'s existing tabs beyond adding one, or any other existing internal route.

## 3. Existing behavior (ground truth, confirmed by code inspection)

- `CauHoiChinhSach` entity: `TieuDe`, `NoiDung`, `NguoiHoiId`, `TrangThai` (default `"MO"`, becomes `"DA_TRA_LOI"` once answered) — one question, many `CauTraLoiChinhSach` answers (`CauHoiId`, `NoiDung`, `NguoiTraLoiId`).
- **Confirmed: no visibility/publication concept exists.** `TrangThai` only distinguishes "awaiting an answer" vs "has at least one answer" — both states are equally real, existing, visible-to-authenticated-users content. This mirrors Phase 3's `SuKien` finding exactly: nothing to gate anonymous access on.
- `ICauHoiChinhSachService.GetAllAsync(string? status)`/`GetByIdAsync(long id)`: no role/visibility filtering today — any authenticated user sees every question regardless of status.
- `CauHoiChinhSachController` (`api/cau-hoi-chinh-sach`): class-level `[Authorize]`. `Create` (ask) has **no action-level attribute of its own** — it relies entirely on the class-level `[Authorize]` for authentication (any authenticated user, no role restriction). `AddAnswer` (`POST /{id}/cau-tra-loi`) has its own `[Authorize(Roles = "STAFF,REVIEWER,MANAGER,ADMIN")]`. `Delete` also has **no action-level attribute of its own** — authentication comes from the class-level attribute, and ownership/role logic (owner-or-admin, only-if-unanswered-for-non-admin) is enforced inside the service.
- Frontend: `pages/PolicyQuestions/{ListPage,DetailPage}.tsx`, both top-level `PrivateRoute` at `/hoi-dap-chinh-sach` and `/hoi-dap-chinh-sach/:id`. List has status-tab filtering + an "Đặt câu hỏi" (ask) modal available to any logged-in user. Detail has an inline answer form shown to every logged-in user regardless of role (backend-enforced via 403, not hidden client-side).
- Existing internal Search already includes `CauHoiChinhSach` results (`SearchService.cs`, top-5 + count, no status filter) — this is pre-existing internal-only functionality, untouched by this phase.

## 4. New behavior

- Anonymous visitors can browse the same questions/answers that authenticated users already see today (§15 A1) via `GET /api/cau-hoi-chinh-sach` and `GET /api/cau-hoi-chinh-sach/{id}`.
- Anonymous visitors cannot ask questions, answer questions, or delete questions — those remain exactly as authenticated/authorized as they are today.
- Internal Policy Q&A management (ask/answer/delete) moves to `/quan-tri/hoi-dap-chinh-sach*`, unchanged in every other respect.

## 5. Backend changes

`CauHoiChinhSachController`:
- Remove the class-level `[Authorize]`.
- Add `[Authorize]` (no role restriction, matching today's exact behavior) directly on `Create` and `Delete` — this is the one wrinkle Phase 4 has that Phase 1-3 didn't: those two actions never had their own attribute because the class-level one covered them, so removing the class-level attribute without this addition would be a real authorization regression (making Ask/Delete anonymous), not an improvement.
- `AddAnswer` keeps its existing `[Authorize(Roles = "STAFF,REVIEWER,MANAGER,ADMIN")]` untouched.
- `GetAll`/`GetById`: no code change beyond the attribute removal — they already have no action-level `[Authorize]`.

| Action | Auth after this change | Reasoning |
|---|---|---|
| `GetAll` | none (public) | No visibility field exists; anonymous sees exactly what authenticated users see today |
| `GetById` | none (public) | Same reasoning |
| `Create` (ask) | `[Authorize]`, any authenticated user (unchanged) | Was implicit via class-level attribute; now explicit on the action itself so removing the class-level attribute doesn't silently open it up |
| `AddAnswer` | `STAFF,REVIEWER,MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `Delete` | `[Authorize]`, any authenticated user, service-enforced ownership (unchanged) | Same reasoning as Create |

No changes to `CauHoiChinhSach`/`CauTraLoiChinhSach` entities, DTOs, or the database.

## 6. Frontend changes

- Move `pages/PolicyQuestions/{ListPage,DetailPage}.tsx` to `pages/Admin/PolicyQuestions/{ListPage,DetailPage}.tsx`, renamed `AdminPolicyQuestionsListPage`/`AdminPolicyQuestionsDetailPage`, internal `/hoi-dap-chinh-sach*` references updated to `/quan-tri/hoi-dap-chinh-sach*`.
- Add a 7th `AdminLayout.tsx` sub-nav tab: "Hỏi đáp chính sách" → `/quan-tri/hoi-dap-chinh-sach`.
- `App.tsx`: remove the 2 top-level `/hoi-dap-chinh-sach*` `PrivateRoute` entries, add matching nested routes under `/quan-tri`.
- Remove "Hỏi đáp chính sách" from `Layout.tsx`'s internal top-nav `navItems` (same precedent as News/Documents/Calendar).
- New public pages: `pages/Public/PolicyQuestionsListPage.tsx` (`/hoi-dap-chinh-sach`) and `pages/Public/PolicyQuestionsDetailPage.tsx` (`/hoi-dap-chinh-sach/:id`), wired via the existing `PublicRoute`. Unlike Calendar, a detail page IS justified here — a list row can't show the full question body plus every answer, matching the existing internal `DetailPage`'s own reasoning for existing.
- Public list: status filter (Tất cả / Chờ trả lời / Đã trả lời — same tabs as internal), no ask button, no pagination (matches existing app-wide pattern — Q&A has none). Public detail: question + full answer thread, no answer form, no delete action.

## 7. Database changes

None. Zero new tables, columns, or migrations.

## 8. API contract

No new endpoints. Existing 5 endpoints, 2 of which change from authenticated-only to anonymous-reachable:

- `GET /api/cau-hoi-chinh-sach?status=` → `CauHoiListDto[]` — now anonymous
- `GET /api/cau-hoi-chinh-sach/{id}` → `CauHoiDto` or 404 — now anonymous
- `POST /api/cau-hoi-chinh-sach` → `CauHoiDto` (201) — unchanged, any authenticated user
- `POST /api/cau-hoi-chinh-sach/{id}/cau-tra-loi` → `CauTraLoiDto` — unchanged, `STAFF,REVIEWER,MANAGER,ADMIN`
- `DELETE /api/cau-hoi-chinh-sach/{id}` → 204 — unchanged, authenticated + service-enforced ownership

## 9. Authorization

Covered in §5's table. The critical verification point: after removing the class-level `[Authorize]`, `Create` and `Delete` must still return 401 for anonymous callers — this is the one place in Phase 4 where a naive "just remove the class attribute" approach (which worked for News/Documents/Calendar because their mutating actions all already had their own explicit attributes) would silently break authorization. Explicit test coverage required.

## 10. Validation

No new validation logic — `CauHoiCreateRequest`/`CauTraLoiCreateRequest` validation (implicit, via existing model binding) is unchanged.

## 11. Error handling

Unchanged: `GetById` returns 404 for a non-existent/soft-deleted question (same convention as News/Documents/Calendar), `AddAnswer`/`Delete` return 404/409/403 exactly as today.

## 12. Test cases

1. Anonymous `GET /api/cau-hoi-chinh-sach` → 200, real data.
2. Anonymous `GET /api/cau-hoi-chinh-sach/{id}` → 200 for an existing question, 404 for a non-existent one.
3. Anonymous `POST /api/cau-hoi-chinh-sach` → **401** (the critical regression check for this phase).
4. Anonymous `DELETE /api/cau-hoi-chinh-sach/{id}` → **401** (same critical check).
5. Authenticated (any role) `POST /api/cau-hoi-chinh-sach` → succeeds, unchanged from today.
6. STAFF `POST /{id}/cau-tra-loi` → succeeds (in the allowed role set).
7. A role outside `STAFF,REVIEWER,MANAGER,ADMIN` (i.e., plain `USER`) attempting `POST /{id}/cau-tra-loi` → 403, unchanged.
8. Owner-only delete-when-unanswered rule still enforced exactly as today (non-admin, non-owner → 403; owner-of-unanswered-question → succeeds; owner-of-answered-question, non-admin → 403).

## 13. E2E scenarios

1. Admin (any authenticated user) asks a question via `/quan-tri/hoi-dap-chinh-sach` → anonymous `GET` (collection + detail) sees it immediately (both `MO` questions and `DA_TRA_LOI` questions are visible — there is no publish step to wait for, since there's no visibility gate at all).
2. STAFF answers the question → anonymous detail reflects the new answer and updated `trangThai`/`soCauTraLoi` after refresh.
3. Confirm a second, unrelated non-existent ID returns 404 to anonymous, not a leak of any kind.
4. Confirm `Create`/`Delete` reject anonymous callers with 401 specifically (not silently succeeding) — this is Phase 4's unique regression risk called out in §9.

## 14. Acceptance criteria

- [ ] `dotnet build`/`dotnet test` pass, zero regressions across the full suite (including Phases 1-3's existing tests).
- [ ] Frontend `type-check`/`build` pass.
- [ ] `/hoi-dap-chinh-sach` and `/hoi-dap-chinh-sach/:id` work anonymously with real data.
- [ ] `/quan-tri/hoi-dap-chinh-sach*` preserves all existing internal functionality (ask/answer/delete, role enforcement).
- [ ] Anonymous `Create`/`Delete` return 401 (the critical Phase-4-specific check).
- [ ] `AddAnswer`'s role restriction is unchanged.
- [ ] No new visibility field, no new migration, no duplicate service/entity.
- [ ] Phases 1-3 (`/api/bai-viet`, `/api/van-ban`, `/lich-cong-tac`, `/quan-tri/lich-cong-tac`) remain fully functional (regression check).

## 15. Out of scope / Assumption log

| # | Assumption | Reason |
|---|---|---|
| A1 | Anonymous visibility = exactly what authenticated users see today (both `MO` and `DA_TRA_LOI` questions, no filtering) | Same reasoning as Phase 3's `SuKien` finding: no visibility field exists in the schema; inventing one is out of scope |
| A2 | Public pages are read-only — no public "ask a question" or "submit an answer" capability | Matches the established News/Documents/Calendar precedent (public browses, doesn't mutate); introducing public-submitted content would be a materially larger scope change (spam/moderation concerns, a new "anonymous asker" identity concept) not requested for this phase |
| A3 | A public detail page IS justified (unlike Calendar's Phase 3 decision) | A question's full body plus every answer doesn't fit in a list row, and the existing internal `DetailPage` already exists for the same reason — this isn't new UI surface, it mirrors existing precedent |
| A4 | `Create`/`Delete` need an explicit `[Authorize]` added, not just left bare | Both currently rely solely on the controller's class-level `[Authorize]` for authentication; removing that class-level attribute without adding this back would be a real, unintended authorization regression — flagged explicitly as this phase's unique risk versus Phase 1-3's simpler removals |

---
