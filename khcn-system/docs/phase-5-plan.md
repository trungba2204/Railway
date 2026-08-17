# Phase 5 (Media / Thư viện) Implementation Plan

**Spec:** `docs/phase-5-spec.md`

**Goal:** Public read-only Media gallery, reusing `MediaAlbum`/`MediaItem` exactly as-is. Smallest backend change of any phase — `GetFile` is already anonymous, and the three mutating actions already have their own explicit role attributes, so there is no auth-wrinkle to fix (unlike Phase 4/6).

## Global Constraints
- No new visibility field, no new migration, no new tables.
- `CreateAlbum`/`UploadItem`/`DeleteItem` keep their exact `[Authorize(Roles = "STAFF,MANAGER,ADMIN")]`, byte-for-byte unchanged.
- No header-nav change (§A2) — link Thư viện from the Footer instead.
- `NhiemVu`'s DE_XUAT behavior must remain byte-for-byte unchanged (frozen ADR) — do not touch `NhiemVuService.cs`/`NhiemVuController.cs` in this phase at all.

---

### Task 1 — Backend: make Media album reads public

**Files:** `backend/src/API/Controllers/MediaController.cs`

- [ ] Remove the class-level `[Authorize]`. `GetAlbums`/`GetAlbumById` get no attribute (they already have none of their own). `GetFile` already `[AllowAnonymous]` — unchanged. `CreateAlbum`/`UploadItem`/`DeleteItem` already have their own `[Authorize(Roles=...)]` — unchanged, untouched.
- [ ] `dotnet build && dotnet test` — expect 44 passed (no new test file needed, this is a pure attribute removal verified via E2E, matching the Phase 3/Phase 5-shell convention for a zero-logic-change auth flip).
- [ ] Real E2E: anonymous `GET /api/media/albums` → 200; anonymous `GET /api/media/albums/{id}` → 200 for a real album, 404 for a bogus id; anonymous `GET /api/media/items/{id}/file` → 200 (regression check, was already anonymous); anonymous `POST /api/media/albums` → 401; anonymous `POST /api/media/albums/{id}/items` → 401; anonymous `DELETE /api/media/items/{id}` → 401; authenticated STAFF create/upload/delete still succeed.
- [ ] `git diff` — confirm exactly one line removed, nothing else in the file changed.
- [ ] Commit: `feat: make Media album reads public (GetFile was already anonymous)`.

### Task 2 — Frontend: relocate internal Media management under `/quan-tri/thu-vien`

**Files:**
- Create: `frontend/src/pages/Admin/Media/GalleryPage.tsx` (moved, renamed `AdminMediaGalleryPage`)
- Delete: `frontend/src/pages/Media/GalleryPage.tsx`
- Modify: `frontend/src/pages/Admin/AdminLayout.tsx` (8th nav tab, "Thư viện" → `/quan-tri/thu-vien`)
- Modify: `frontend/src/App.tsx` (remove old top-level `/thu-vien` `PrivateRoute`, add nested route under `/quan-tri`)
- Modify: `frontend/src/components/Layout.tsx` (remove "Thư viện" from the internal top-nav, same precedent as News/Documents/Calendar/Policy-Q&A)

- [ ] Copy `GalleryPage.tsx` verbatim, rename export, strip outer max-width wrapper (matches `AdminLayout`'s own container, same as every prior relocation).
- [ ] `git rm` the old file.
- [ ] Add nav tab, update routes, remove old internal nav entry (check `Images` icon import isn't orphaned before removing).
- [ ] `npm run type-check && npm run build` — 0 errors. `grep -rn "pages/Media/GalleryPage" frontend/src` → nothing outside `Admin/Media/`.
- [ ] Functional check through the dev proxy: authenticated STAFF `GET /api/media/albums` via `:5173` proxy still works; `/quan-tri/thu-vien` resolves in the route table; old top-level `/thu-vien` route gone.
- [ ] Commit: `refactor: move internal Media management under /quan-tri/thu-vien` (single commit — stage all files together).

### Task 3 — Frontend: public Media gallery page

**Files:**
- Create: `frontend/src/pages/Public/MediaGalleryPage.tsx`
- Modify: `frontend/src/App.tsx` (new `/thu-vien` route under `PublicRoute`)
- Modify: `frontend/src/components/Footer.tsx` (add a real "Thư viện" link to the existing "Liên kết" or "Hỗ trợ" column)

- [ ] Build `PublicMediaGalleryPage`: breadcrumb + banded title ("Thư viện") matching the established `AboutPage.tsx`/`TasksPage.tsx` pattern, `bg-background` content section, album grid (cover image via `mediaFileUrl(coverItemId)`, name, item count) using `mediaService.getAlbums()`, click-through to an album's item grid + lightbox viewer (reuse the internal page's lightbox logic/pattern, read-only — no upload/delete buttons, no "Tạo album" button). Loading/empty/error states via existing primitives.
- [ ] Wire `/thu-vien` in `App.tsx` under `PublicRoute`.
- [ ] Add a real `/thu-vien` link to `Footer.tsx`'s existing link columns (no new column needed — add to "Liên kết" or "Hỗ trợ", whichever reads more naturally next to the existing entries).
- [ ] `npm run type-check && npm run build` — 0 errors.
- [ ] Real E2E: create a real album + upload a real image as STAFF (authenticated), confirm anonymous `GET /api/media/albums` via `:5173` proxy sees it, confirm the public page's `mediaFileUrl()` for that item returns the real file anonymously (200, correct content-type), byte-diff the served file against the uploaded source file.
- [ ] Full Phase 5 regression pass: `dotnet build && dotnet test` fresh (44 passed, no drift); confirm `/quan-tri/thu-vien` still resolves; confirm all previously-shipped public routes/APIs still respond (`/api/bai-viet`, `/api/van-ban`, `/api/su-kien`, `/api/cau-hoi-chinh-sach`, `/api/nhiem-vu`) — and explicitly re-verify `NhiemVu`'s DE_XUAT behavior is byte-for-byte unchanged (a DE_XUAT task still 404s anonymously, still visible authenticated) since the ADR requires this be checked, not assumed, after any phase touching the same backend.
- [ ] Real Playwright screenshots of `/thu-vien` at 1440px and 390px if the browser tooling installed earlier this session is still available (`~/Library/Caches/ms-playwright`) — confirm no horizontal overflow, confirm real images render.
- [ ] Commit: `feat: public Media gallery page with real album/image data`.

---

## Self-Review
Spec coverage: §5-7 (auth) → Task 1; §10 (frontend relocation + public page) → Tasks 2-3; §16-17 (tests/E2E) → each task's verification steps, with the DE_XUAT-unchanged re-check explicitly folded into Task 3's regression pass per the ADR's own requirement that this be re-verified, not assumed, after future phases. No placeholders. Component names (`AdminMediaGalleryPage`, `PublicMediaGalleryPage`) each defined once, referenced identically in `App.tsx`.
