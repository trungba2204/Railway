# Public User Site — Phase 1 (Shell + Homepage + News): Design Specification

**Status:** Approved by user, formal spec for review before implementation planning
**Date:** 2026-08-15
**Supersedes/extends:** `2026-08-13-full-system-redesign-design.md` (this spec is the first concrete slice of that plan's "News" public-facing dimension)

## 0. Goal

Add a genuinely public (unauthenticated) website to the existing khcn-system application, sharing the same ASP.NET Core backend and MySQL database as the existing internal/admin system — no second backend, no second database, no duplicated content tables, no mock data. Phase 1 proves this pattern end-to-end on one module (News) before extending to Documents, Calendar, Policy Q&A, Media, and Search in later phases.

## 1. Scope

**In scope for Phase 1:**
- `PublicLayout` component (header, flat public nav, footer) — separate from the existing internal `Layout.tsx`, which is untouched.
- Public routing: `/` (homepage), `/tin-tuc` (news list), `/tin-tuc/:id` (news detail) — none wrapped in the existing `PrivateRoute`.
- Public homepage: editorial page-lead + a real News teaser section (latest published articles).
- Public news list and detail pages, backed by real data only.
- Backend: `BaiVietController`'s three read actions (`GetAll`, `GetById`, `GetCategories`) become reachable without authentication. No new publication workflow — reuses `BaiViet`'s existing `NHAP → CHO_DUYET → DA_DANG` / `TU_CHOI` states exactly as already implemented.

**Explicitly out of scope for Phase 1** (later phases per the approved decomposition):
- Documents, Calendar, Policy Q&A, Media, Search public pages.
- Any change to `VanBanService`'s missing visibility filtering (tracked as a known gap to fix in the Documents phase, not here).
- The `/gioi-thieu` (About) page — confirmed as a static-content page for a later, smaller phase, not part of this spec.
- Any change to the internal system's routes, `Layout.tsx`, `AdminLayout`, or any authenticated page.

## 2. Routing & shell architecture

- `/` currently redirects to `/dashboard` (which requires login). This changes: `/` becomes the public homepage, reachable by anyone. `/login` and the post-login redirect to `/dashboard` are unchanged — the internal system is otherwise untouched, just no longer the default landing page.
- New `PublicLayout` component, structurally similar in spirit to the existing `Layout.tsx` (utility-bar-over-header-over-content-over-footer) but with public-appropriate content: no user menu, no role-aware nav, a single small "Đăng nhập nội bộ" link (→ `/login`) instead. Reuses the existing `Footer.tsx` component as-is (org contact info is identical for both audiences).
- New `PublicRoute` wrapper (parallel to the existing `PrivateRoute`) that renders `PublicLayout` directly with no auth check — there is no "logged out state" to redirect from; these routes simply don't require a session.
- New public nav items: Trang chủ (`/`) · Tin tức (`/tin-tuc`) · Giới thiệu (`/gioi-thieu`, added as a route in this phase pointing to a placeholder page so the nav isn't broken, but its real static content is out of scope per §1 — implementer note: a one-line placeholder page is acceptable here, this is not "building the About page," it's "not leaving a 404 in the nav").

## 3. Backend changes — `BaiVietController`

Current state (verified by reading the file): the class carries a blanket `[Authorize]` at the top, and every mutating action (`Create`, `Update`, `Submit`, `Approve`, `Reject`) already carries its own explicit `[Authorize(Roles=...)]` attribute independently of the class-level one. `GetAll`, `GetById`, and `GetCategories` (the three GET actions) currently have no action-level `[Authorize]` of their own — they only inherit the class-level one.

**The entire backend change for this phase is: remove the class-level `[Authorize]` attribute.**

This is deliberately minimal and low-risk:
- The five mutating actions are **unaffected** — each already enforces its own role requirement independently, per the user's explicit instruction to keep Create/Update/Submit/Approve/Reject protected unchanged, including Approve/Reject's existing `REVIEWER,MANAGER,ADMIN` requirement.
- The three GET actions become reachable without a token.

| Action | Auth after this change | Reasoning |
|---|---|---|
| `GetAll` | none (public) | Already computes `CanSeeUnpublished` from `User.IsInRole(...)`, which evaluates `false` for every role check on an anonymous request — degrades correctly to published-only with zero new filtering logic |
| `GetById` | none (public) | Same mechanism; returns `404` (not `403`) for non-public articles when the caller can't see them — this is the service's **existing** behavior (`GetByIdAsync` returns `null` when `!canView`, and the controller already maps `null → NotFound()`), preserved unchanged per the user's explicit instruction |
| `GetCategories` | none (public) | Static reference data (category names), no visibility concept applies |
| `Create` | `STAFF,MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `Update` | `STAFF,MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `Submit` | `STAFF,MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `Approve` | `REVIEWER,MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `Reject` | `REVIEWER,MANAGER,ADMIN` (unchanged) | own attribute, untouched |

No changes to `BaiVietService`, `BaiViet` entity, DTOs, or the database — the existing status model (`NHAP`/`CHO_DUYET`/`DA_DANG`/`TU_CHOI`) is reused exactly as-is, per the user's explicit "do not introduce any new publication workflow" instruction.

## 4. Public API surface (Phase 1)

No new endpoints — the three existing `BaiVietController` GET actions, now reachable anonymously:

- `GET /api/bai-viet?danhMucId=&status=` → `BaiVietListDto[]`, published-only for anonymous callers
- `GET /api/bai-viet/{id}` → `BaiVietDto` or `404`
- `GET /api/bai-viet/danh-muc` → `DanhMucBaiVietDto[]`

## 5. Homepage composition

Editorial page-lead (label + large heading + short description, matching the pattern already established on the internal `Dashboard.tsx`) followed by a "Tin tức mới nhất" section: the 4 most recent `DA_DANG` articles via `GET /api/bai-viet` (no `status` param needed — anonymous calls are published-only by construction), rendered as cards (image-less for now, since News doesn't yet have a cover-image field wired up — title, category, date, summary only). No other homepage sections in this phase — avoids building UI ahead of data that doesn't exist yet (same principle applied to the internal Dashboard earlier this session).

## 6. Public News pages

- **`/tin-tuc`**: card-grid list, category sidebar filter (from `GET /api/bai-viet/danh-muc`), pagination is out of scope for Phase 1 given News has no backend pagination yet anywhere in the app (matches the existing pattern used by every other list page this session — pagination controls present but degrade to "show everything" when the backend doesn't paginate).
- **`/tin-tuc/:id`**: article detail — title, category, date, summary, full content. No workflow action buttons (Submit/Approve/Reject) — those stay exclusively on the internal `/tin-tuc/:id` admin-facing page; the public detail page is read-only. On `404` (article not found or not publicly visible), render a proper public-facing "not found" state, not a raw error.

## 7. Testing plan

### 7.1 Backend — publication lifecycle E2E test (new)

A single, explicit end-to-end test walking the full lifecycle exactly as specified:

1. Create an article (as an authenticated STAFF user) → status `NHAP`. Assert an **anonymous** `GET /api/bai-viet` does not include it, and an anonymous `GET /api/bai-viet/{id}` returns `404`.
2. Submit it → status `CHO_DUYET`. Repeat both anonymous assertions — still invisible.
3. Approve it (as REVIEWER) → status `DA_DANG`. Repeat both anonymous assertions — **now visible**, and the detail response's content matches what was created.
4. Edit the article (as STAFF, while still checking the edit-allowed state per existing rules) — if `BaiVietService.UpdateAsync`'s existing rule (`NHAP` or `TU_CHOI` only) blocks editing a `DA_DANG` article, this step instead exercises the **existing reject-then-resubmit-then-approve** path to reach an edited `DA_DANG` state, since Phase 1 must not alter `UpdateAsync`'s existing business rule. Assert the anonymous detail response reflects the final content.
5. Reject a second, separate test article that was `CHO_DUYET` → status `TU_CHOI`. Assert anonymous callers cannot see it via either endpoint.

This single test (or a small cluster of focused tests covering the same ground, whichever reads more clearly in code) satisfies the user's explicit requirement for both collection and detail coverage, and for confirming re-hidden content stays hidden after leaving `DA_DANG`.

### 7.2 Backend — unit tests (extending existing `BaiVietServiceTests.cs`)

The existing test file already has `GetAllAsync_HidesUnpublishedFromPublicView`. Add the equivalent for `GetByIdAsync` (an anonymous/`includeUnpublished: false` caller requesting a non-`DA_DANG` article's ID gets `null`, which the controller already maps to `404`) — this is the one gap in current unit coverage the E2E test in §7.1 would otherwise be the only thing catching.

### 7.3 Frontend

- `npm run type-check`, `npm run build`, `npm run test` — same standard as every module this session.
- Real E2E against the running dev server: with the backend's `[Authorize]` removed, confirm via `curl` **with no `Authorization` header** that `/tin-tuc` and `/tin-tuc/:id` data loads through the actual Vite proxy path (not just a direct backend call) — matching this session's established verification standard, and directly exercising what a real anonymous browser visitor would experience.
- Visual verification caveat carried forward explicitly: this environment has no real browser/screenshot tool. Structural/compiled-output verification will be performed and reported as such; actual visual review remains the user's to perform at `http://localhost:5173/`.

## 8. Non-goals (explicit, to prevent scope creep during implementation)

- No pagination backend work (News has none anywhere yet).
- No cover-image field on `BaiViet` (not requested, homepage/list cards are text-only this phase).
- No changes to `VanBanService`, `SuKienService`, `CauHoiChinhSachService`, or `MediaService` visibility logic — those are later phases' concerns.
- No new database migration — zero schema changes in this phase.
- No changes to `Layout.tsx`, `AdminLayout.tsx`, or any existing internal route.

## 9. Assumption log

| # | Assumption | Reason |
|---|---|---|
| A1 | `/gioi-thieu` gets a placeholder page (not full content) in this phase, only so the public nav doesn't link to a 404 | User confirmed About is a separate, later, static-content phase; a nav item pointing nowhere would be a worse interim state than a one-line placeholder |
| A2 | Homepage news cards are text-only (no images) | `BaiViet` has no cover-image field; adding one is a real scope increase not requested for Phase 1 |
| A3 | If `UpdateAsync`'s existing `NHAP`/`TU_CHOI`-only edit rule blocks "editing a published article" as literally described in the user's lifecycle test, the test exercises reject→resubmit→re-approve instead, since Phase 1 must not change that existing business rule | Preserves "reuse existing rules exactly" while still fulfilling "edited content must update publicly" in spirit — flagged explicitly rather than silently deciding either way |

---

**Next step:** please review this spec, especially §3 (the single-line backend change) and §7.1 (the lifecycle test) and A3. Once approved, I'll invoke the writing-plans skill to produce the implementation plan, then stop again for your review before executing anything.
