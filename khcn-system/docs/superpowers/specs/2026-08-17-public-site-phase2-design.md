# Public User Site — Phase 2 (Documents): Design Specification

**Status:** Approved by user, formal spec for review before implementation planning
**Date:** 2026-08-17
**Supersedes/extends:** `2026-08-15-public-site-phase1-design.md` (Phase 1 shipped the public shell, homepage, and News; this spec is the second slice — Documents)

## 0. Goal

Extend the public, unauthenticated website with a Documents (`VanBan`) section, sharing the exact same ASP.NET Core backend and MySQL database as the existing internal/admin system — no second backend, no second database, no duplicated content tables, no new workflow, no mock data.

## 1. Scope

**In scope for Phase 2:**
- Backend: add visibility filtering to `VanBanService.GetAllAsync`/`GetByIdAsync` (none exists today — confirmed by reading the current code), matching the "reuse `BaiViet`'s pattern" precedent but scoped so it changes nothing about existing internal behavior (see §3).
- Backend: `VanBanController`'s `GetAll`/`GetById` become reachable without authentication. No new publication workflow — reuses `VanBan`'s existing `NHAP → CHO_DUYET → DA_DUYET` / `TU_CHOI` states exactly as already implemented.
- Backend: two new anonymous, publication-gated endpoints for attachment listing and download, reusing the existing `FileAttachmentService` (see §4).
- Frontend: move internal Documents management from `/van-ban*` to `/quan-tri/van-ban*` (same route-conflict resolution pattern as News in Phase 1).
- Frontend: public `/van-ban` (list) and `/van-ban/:id` (detail) pages, read-only, backed by real data only.

**Explicitly out of scope for Phase 2** (later phases per the approved decomposition):
- Calendar, Policy Q&A, Media, Search public pages.
- Any change to `SuKienService`/`CauHoiChinhSachService`/`MediaService` visibility logic.
- Any change to `Layout.tsx`, `AdminLayout.tsx`'s existing tabs, or any other existing internal route.
- Any document category concept (none exists in the current schema — not being invented here).
- Any change to the legacy, unused `VanBanDinhKem` entity (dead code, confirmed unreferenced by any service/controller — left untouched).

## 2. Ground truth (confirmed by direct code inspection, not assumption)

- `VanBan` entity (`backend/src/Domain/Entities/VanBan.cs`): `Nam` (short), `SoHieuVanBan`, `TrichYeuVanBan`, `NguoiKy`, `NgayBanHanh`, `TrangThai` (default `"NHAP"`), `NguoiDuyetId`, `NgayDuyet`, `LyDoTuChoi`. Status values in actual use: `NHAP | CHO_DUYET | DA_DUYET | TU_CHOI` (not `"DA_DANG"`/`"APPROVED"` — those only ever appeared in historical migration-backfill data, not live code).
- **Confirmed real gap:** `VanBanService.GetAllAsync(short? nam, string? status)` and `GetByIdAsync(long id)` have **zero** visibility/status/role filtering today. Any authenticated user of any role can currently see documents of every status via the existing internal `/van-ban` pages. `status` as a query param is an exact-match filter, not an exclusion filter — omitting it returns all statuses.
- Attachments do **not** flow through `VanBanDinhKem` (dead code — registered as a DbSet, never referenced by any service or controller). They flow through the generic polymorphic `TaiLieuDinhKem` table via `FileAttachmentService`/`FileUploadController` (`api/files/*`), the same mechanism shared by `NhiemVu`, `BaoCao`, `HoiDong`. `FileAttachmentService.AllowedEntityTypes` includes `"VanBan"`.
- Storage: files are written to `{Storage:Path}/{entityType}/{entityId}/{Guid}{ext}` on local disk; only the **relative path** is persisted in `TaiLieuDinhKem.FilePath`, never a raw filesystem path — and no current DTO (`FileAttachmentDto`: `Id, FileName, ContentType, FileSize, CreatedAt`) ever serializes a path to the client.
- `FileUploadController` (`api/files`) is class-level `[Authorize]`, with no `[AllowAnonymous]` anywhere — unlike `MediaController.GetFile`, which is deliberately anonymous because `<img src>` can't send a bearer token. Documents' attachment downloads have no existing public path.
- `VanBanController` is class-level `[Authorize]` (bare — any authenticated user, any role), with `Create`/`Update` → `STAFF,MANAGER,ADMIN`, `Submit` → `STAFF,MANAGER,ADMIN`, `Approve`/`Reject` → `REVIEWER,MANAGER,ADMIN`. No category endpoint exists (no `DanhMucVanBan` anywhere in the schema).
- Internal frontend: `pages/Documents/{ListPage,CreatePage,DetailPage}.tsx`. List filters by year only, no status filter UI. Create page has no attachment upload (attachments are added from the detail page only, via the shared `<FileAttachments entityType="VanBan" entityId={id}/>` component). Detail page has the Submit/Approve/Reject buttons plus embedded `FileAttachments` (upload/list/download/delete) and `AuditHistory`. No separate Edit/Update page exists today (Update exists on the backend but has no dedicated frontend route — out of scope to add one; not part of this spec).
- All three internal routes (`/van-ban`, `/van-ban/tao-moi`, `/van-ban/:id`) are top-level `PrivateRoute` entries in `App.tsx` — same collision with the desired public `/van-ban`/`/van-ban/:id` paths that News hit in Phase 1.

## 3. Backend changes — visibility filtering

**Design constraint (explicit user requirement):** anonymous callers must only ever see `DA_DUYET` documents; every existing authenticated/internal caller, regardless of role, must continue to see exactly what they can see today (i.e., everything, unfiltered) — this is a deliberate departure from `BaiVietService`'s role-gated pattern (`STAFF/REVIEWER/MANAGER/ADMIN` vs plain `USER`), because `VanBan` never had that gate and introducing it now would be an unrequested internal behavior change, not merely an extension.

`IVanBanService` signatures change to:

```csharp
Task<List<VanBanListDto>> GetAllAsync(short? nam, string? status, bool includeUnpublished);
Task<VanBanDto?> GetByIdAsync(long id, bool includeUnpublished);
```

`VanBanService.GetAllAsync`: when `!includeUnpublished`, add `.Where(v => v.TrangThai == "DA_DUYET")` before the existing `nam`/`status` filters (so an anonymous caller passing `status=NHAP` gets nothing, not a leak — the visibility filter is unconditional, applied before any caller-supplied filter).

`VanBanService.GetByIdAsync`: when `!includeUnpublished` and the found document's `TrangThai != "DA_DUYET"`, return `null` (controller maps `null → NotFound()`, preserving the 404-not-403 convention already established for `BaiViet` in Phase 1).

`VanBanController`:
- Remove the class-level `[Authorize]`.
- `GetAll`/`GetById` compute `bool includeUnpublished = User.Identity?.IsAuthenticated == true;` — any authenticated principal (any role) gets `true` (everything, exactly today's behavior); an anonymous request gets `false` (DA_DUYET-only). This is intentionally simpler than `BaiViet`'s role-check because it must reproduce "any authenticated user sees everything," not a role subset.
- `Create`, `Update`, `Submit`, `Approve`, `Reject` keep their existing `[Authorize(Roles=...)]` attributes byte-for-byte unchanged.

| Action | Auth after this change | Reasoning |
|---|---|---|
| `GetAll` | none (public), filtered via `includeUnpublished` | Anonymous → DA_DUYET only; any authenticated caller → unchanged (everything) |
| `GetById` | none (public), filtered via `includeUnpublished` | Same; returns 404 (not 403) for non-visible documents to anonymous callers |
| `Create` | `STAFF,MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `Update` | `STAFF,MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `Submit` | `STAFF,MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `Approve` | `REVIEWER,MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `Reject` | `REVIEWER,MANAGER,ADMIN` (unchanged) | own attribute, untouched |

No changes to `VanBan` entity, DTOs, or the database — the existing status model is reused exactly as-is.

## 4. Backend changes — public attachment access

Two new actions on `VanBanController`, both `[AllowAnonymous]`, both re-verifying the parent document's publication state independently of any client-supplied assumption (an attachment's existence must never be inferable just because its `fileId` is known):

```
GET /api/van-ban/{id}/dinh-kem
GET /api/van-ban/{id}/dinh-kem/{fileId}/download
```

Both actions:
1. Load the parent `VanBan` by `id`. If it does not exist, or `TrangThai != "DA_DUYET"`, return `404` immediately — before touching attachment data at all.
2. Only if the parent is `DA_DUYET`, delegate to the existing `IFileAttachmentService` (`GetByEntityAsync("VanBan", id)` for the list action; the existing download-by-id logic, e.g. `GetDownloadInfoAsync(fileId)` or equivalent already used by `FileUploadController.Download`, for the download action — the implementer must read `FileUploadController.Download`'s exact current body and reuse the same service call, not reimplement file streaming).
3. For the download action, additionally verify the resolved attachment's `EntityType == "VanBan"` and `EntityId == id` (the `id` route parameter) before streaming — this prevents a `fileId` belonging to a different, unrelated `VanBan` (or a completely different entity type sharing the same polymorphic table) from being served through this document's URL.

No new file-storage code, no new DTOs beyond what `FileAttachmentService` already returns — this is routing/authorization logic only, reusing 100% of the existing storage/streaming implementation.

**Required test matrix (explicit, from user's adjustment):**

| Document state | `GET .../dinh-kem` (list) | `GET .../dinh-kem/{fileId}/download` |
|---|---|---|
| `DA_DUYET` (Document A) | 200, real attachment metadata | 200, real file bytes |
| `NHAP` / `CHO_DUYET` (Document B) | 404 | 404 — even when `fileId` is a real, valid ID for that document's actual attachment |

## 5. Frontend — route relocation

Identical pattern to Phase 1's News relocation:
- Move `pages/Documents/{ListPage,CreatePage,DetailPage}.tsx` to `pages/Admin/Documents/{ListPage,CreatePage,DetailPage}.tsx`, renamed `AdminDocumentsListPage`/`AdminDocumentsCreatePage`/`AdminDocumentsDetailPage`, all internal `/van-ban*` references updated to `/quan-tri/van-ban*`.
- Add a 5th `AdminLayout.tsx` sub-nav tab: "Văn bản" → `/quan-tri/van-ban`.
- `App.tsx`: remove the 3 top-level `/van-ban*` `PrivateRoute` entries, add matching nested routes under `/quan-tri`.

## 6. Frontend — public Documents pages

- **`/van-ban`**: institutional table (desktop) / card list (mobile — responsive breakpoint, not two separate pages) showing Năm, Số hiệu văn bản, Trích yếu văn bản, Người ký, Ngày ban hành. Year filter (the only filter that exists today — no category concept to filter by). No pagination (matches the existing app-wide pattern: Documents has none anywhere yet). Loading/empty/error states required.
- **`/van-ban/:id`**: read-only detail — Năm, Số hiệu văn bản, Trích yếu văn bản, Người ký, Ngày ban hành, and an attachment list (file name, size) with working download links pointed at the new public download endpoint. No Submit/Approve/Reject/Edit UI — those remain exclusively on the internal `/quan-tri/van-ban/:id` page. On non-visible/missing document, render a proper "not found" state (404 from the API), not a raw error.

## 7. Testing plan

### 7.1 Backend — unit tests (new `VanBanServiceTests.cs` if none exists, or extending it)

- `GetAllAsync_AnonymousOnlySeesDaDuyet`: seed documents in each of the 4 statuses; call with `includeUnpublished: false`; assert only the `DA_DUYET` one is returned.
- `GetAllAsync_AuthenticatedSeesEverything`: same seed; call with `includeUnpublished: true`; assert all 4 are returned (proves internal behavior is unchanged).
- `GetByIdAsync_AnonymousHidesNonPublished`: seed a `NHAP` document; call with `includeUnpublished: false`; assert `null`.
- `GetByIdAsync_AnonymousShowsPublished`: seed a `DA_DUYET` document; call with `includeUnpublished: false`; assert non-null with correct fields.
- `GetByIdAsync_AuthenticatedSeesNonPublished`: seed a `NHAP` document; call with `includeUnpublished: true`; assert non-null (proves internal behavior unchanged).

### 7.2 Backend — attachment security tests

Cover exactly the matrix in §4: `DA_DUYET` parent → list 200 + download 200 with correct bytes; `NHAP`/`CHO_DUYET` parent → list 404 + download 404 even when the `fileId` is a real, existing attachment ID belonging to that hidden document.

### 7.3 Backend — real E2E (curl-based, matching Phase 1's established convention)

Full lifecycle exactly as specified by the user:
1. Create document (STAFF) → `NHAP`. Anonymous GET collection/detail → hidden (empty/404).
2. Submit → `CHO_DUYET`. Still hidden.
3. Approve (REVIEWER) → `DA_DUYET`. Anonymous GET detail returns it with all 6 required fields (Năm, Số hiệu văn bản, Trích yếu văn bản, Người ký, Ngày ban hành, and attachment list) matching what was created.
4. Upload a real attachment (as STAFF, via the existing `/api/files/upload` endpoint) before or after approval. Anonymous attachment list returns it; anonymous download returns the real file bytes, verified byte-identical (or checksum-equal) to the uploaded file.
5. Edit the document (respecting `UpdateAsync`'s existing `NHAP`/`TU_CHOI`-only rule — same A3-style reject→edit→resubmit→approve path used in Phase 1 if editing a `DA_DUYET` document directly is blocked). Anonymous detail reflects the updated content after refresh.
6. Confirm mutating endpoints still reject anonymous callers (401) and wrong-role callers (403) exactly as before.

### 7.4 Frontend

- `npm run type-check`, `npm run build` — same standard as every module.
- Real E2E against the running dev server: anonymous `curl` (no `Authorization` header) through the actual Vite proxy for `/van-ban`, `/van-ban/:id`, and the attachment endpoints.
- Visual verification caveat carried forward explicitly: no real browser/screenshot tool exists in this environment. Structural/compiled-output and data-flow verification will be performed and reported as such; actual visual/responsive review remains the user's to perform.

## 8. Non-goals (explicit, to prevent scope creep)

- No pagination backend work (Documents has none anywhere yet).
- No document category concept (doesn't exist in the schema; not being added).
- No new database tables, columns, or migrations.
- No changes to `VanBanDinhKem` (confirmed dead code, left as-is).
- No changes to the shared `/api/files` (`FileUploadController`) endpoints — they remain fully authenticated for all other entity types.
- No Edit/Update UI added to the internal Documents pages (none exists today; not part of this spec to add one).
- No Calendar, Policy Q&A, Media, or Search work.

## 9. Assumption log

| # | Assumption | Reason |
|---|---|---|
| A1 | `includeUnpublished` is computed purely from `User.Identity?.IsAuthenticated`, not from role, for VanBan specifically (unlike BaiViet's role-gated version) | User explicitly required that existing internal authorization/visibility behavior for VanBan not change at all — VanBan never had a role gate, so introducing one now would be a new, unrequested behavior change |
| A2 | The public attachment download endpoint re-verifies both the parent document's publication state AND that the requested `fileId` actually belongs to that same document (`EntityType`/`EntityId` match) | User's explicit requirement: "Do not rely on fileId existence alone" — prevents a hidden document's attachment (or an unrelated entity's attachment sharing the polymorphic table) from being reachable via a guessed ID |
| A3 | If `UpdateAsync`'s existing `NHAP`/`TU_CHOI`-only edit rule blocks directly editing a `DA_DUYET` document, the E2E test exercises the same reject→edit→resubmit→approve path established in Phase 1 for BaiViet, since this phase must not change that existing business rule | Preserves "reuse existing rules exactly" while still fulfilling "edited content must update publicly" in spirit |
| A4 | No dedicated Edit/Update page is added to the internal Documents UI in this phase | Out of the user's stated Phase 2 scope (Documents public exposure only); the backend `UpdateAsync`/`PUT` already exists and is unaffected either way |

---

**Next step:** review this spec, especially §3 (the anonymous-vs-authenticated visibility scoping, a deliberate departure from BaiViet's pattern per your explicit instruction) and §4 (the attachment security model). Once approved, I'll write the implementation plan.
