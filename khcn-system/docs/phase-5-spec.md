# Phase 5 (Media / Thư viện) — Specification

## 1. Objective
Add a public, read-only Media gallery (`/thu-vien`) sharing the existing `MediaAlbum`/`MediaItem` entities and backend exactly as-is — the last of the two items explicitly named as deferred in every prior phase spec.

## 2. Business requirement
Public exposure of the Media gallery is **EXPLICIT**: named as a deferred later phase in `docs/superpowers/specs/2026-08-15-public-site-phase1-design.md:21`, phase2-design.md:21, phase3-design.md:19/102, and `docs/phase-4-spec.md:20` — all repeatedly list "Media, Search" as the remaining deferred pair. This phase implements Media; Search remains deferred (see §19 Out of scope).

## 3. Evidence/source
- `MediaController.GetFile` (`GET /api/media/items/{id}/file`) is **already** `[AllowAnonymous]` today, with an existing code comment explicitly justifying it as public-facing gallery content — this is the strongest possible internal precedent that Media was always intended to be public-reachable.
- `MediaAlbum`/`MediaItem` entities have **no visibility/status field of any kind** (confirmed by reading `backend/src/Domain/Entities/MediaAlbum.cs` in full) — same situation as Phase 3's Calendar (`SuKien`).

## 4. Existing behavior
- `MediaController` (`api/media`): class-level `[Authorize]`. `GetAlbums`, `GetAlbumById` have no action-level attribute (inherit class-level auth only — currently any authenticated user). `GetFile` is already `[AllowAnonymous]`. `CreateAlbum`, `UploadItem`, `DeleteItem` each already have their own explicit `[Authorize(Roles = "STAFF,MANAGER,ADMIN")]` — **unlike Phase 4/6's Q&A/NhiemVu, there is no auth wrinkle here**: removing the class-level attribute cannot accidentally expose any mutating action, since all three already enforce their own requirement independently.
- `IMediaService`/`MediaService`: `GetAlbumsAsync()`/`GetAlbumByIdAsync(id)` have zero visibility filtering — same as `SuKienService` pre-Phase-3.
- Internal frontend: `frontend/src/pages/Media/GalleryPage.tsx`, single top-level `PrivateRoute` at `/thu-vien` (no sub-routes — Create/Upload/Delete are all modal/inline actions on this one page, same shape as Calendar's single-route precedent).

## 5. New behavior
- Anonymous visitors can browse albums and view/download images/files via the exact same endpoints authenticated users already use — no filtering logic is added anywhere (§13, precedent from Phase 3: no visibility field exists, so anonymous mirrors authenticated exactly, per the established "do not invent a new business rule" principle).
- Anonymous visitors cannot create albums, upload items, or delete items — unchanged, already enforced independently of the class-level attribute.
- Internal Media management moves to `/quan-tri/thu-vien` (route-conflict resolution, identical pattern to News/Documents/Calendar/Policy-Q&A).

## 6. User roles
No change. `STAFF,MANAGER,ADMIN` keep create/upload/delete. Anonymous and all authenticated roles keep read access (unchanged for authenticated; newly extended to anonymous).

## 7. Authorization
| Action | Auth after this change | Reasoning |
|---|---|---|
| `GetAlbums` | none (public) | No visibility field exists; mirrors authenticated behavior exactly |
| `GetAlbumById` | none (public) | Same reasoning; 404 for a non-existent album, unchanged |
| `GetFile` | none (public), unchanged | Already anonymous before this phase |
| `CreateAlbum` | `STAFF,MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `UploadItem` | `STAFF,MANAGER,ADMIN` (unchanged) | own attribute, untouched |
| `DeleteItem` | `STAFF,MANAGER,ADMIN` (unchanged) | own attribute, untouched |

## 8. Database impact
None. Zero new tables, columns, or migrations.

## 9. API impact
No new endpoints. `GET /api/media/albums` and `GET /api/media/albums/{id}` become anonymous-reachable; `GET /api/media/items/{id}/file` unchanged (already anonymous).

## 10. Frontend impact
- Move `pages/Media/GalleryPage.tsx` to `pages/Admin/Media/GalleryPage.tsx` (renamed `AdminMediaGalleryPage`), nested under `/quan-tri/thu-vien` in `AdminLayout`'s nav (8th tab).
- New `pages/Public/MediaGalleryPage.tsx` at `/thu-vien` — read-only album grid + lightbox viewer, no upload/create/delete UI, using the same real `mediaService.getAlbums()`/`getAlbumById()`/`mediaFileUrl()` calls the internal page already uses.
- `PublicLayout.tsx`: no nav-item change needed — "Thư viện" was never in the header nav list built during Phase 5 (Figma redesign); adding it now as a 9th item risks header overflow already tuned for 8 items. Add it to the footer's "Liên kết"/"Hỗ trợ" column instead (real link, no dead link, consistent with existing footer link additions each phase) and link it from the homepage's quick-link grid if a slot is judged reasonable — implementer's call, documented at implementation time.

## 11. Validation rules
None new — `CreateAlbumRequest`/upload validation unchanged.

## 12. Error handling
Unchanged: `GetAlbumById` returns 404 for a non-existent album (same convention as every other public detail endpoint this project has built). `GetFile` returns 404 for a non-existent/deleted item.

## 13. Business rules
No new visibility rule. Anonymous sees exactly what authenticated users see (§5) — same reasoning as Phase 3's Calendar decision, since no field exists to gate on and inventing one would violate the "do not invent business rules" principle re-affirmed by the NhiemVu ADR.

## 14. Explicit assumptions
| # | Assumption | Reason |
|---|---|---|
| A1 | Anonymous visibility = exactly what authenticated users see (no filtering) | No visibility field exists on `MediaAlbum`/`MediaItem`; matches Phase 3 Calendar precedent exactly |
| A2 | No public "Thư viện" header-nav item added; linked from Footer + (optionally) homepage quick-links instead | The header nav was deliberately fixed at 8 items during the Figma-reference redesign and tuned to avoid overflow at 1024px; adding a 9th item risks re-breaking that without re-doing the same overflow verification work |

## 15. Undecided rules
None for this phase — no ambiguous business rule blocks implementation (unlike the NhiemVu DE_XUAT case).

## 16. Test scenarios
1. Anonymous `GET /api/media/albums` → 200, real data.
2. Anonymous `GET /api/media/albums/{id}` → 200 for existing album, 404 for non-existent.
3. Anonymous `GET /api/media/items/{id}/file` → 200 (already worked before this phase — regression check only).
4. Anonymous `POST /api/media/albums` → 401.
5. Anonymous `POST /api/media/albums/{id}/items` → 401.
6. Anonymous `DELETE /api/media/items/{id}` → 401.
7. Authenticated STAFF create-album/upload-item/delete-item still succeed exactly as before.

## 17. E2E scenarios
Admin creates an album + uploads a real image → anonymous `GET /api/media/albums` sees it → anonymous can load the image via `mediaFileUrl()` on the public `/thu-vien` page → byte-verify the served file matches the uploaded file.

## 18. Acceptance criteria
- [ ] `dotnet build`/`dotnet test` pass, zero regressions.
- [ ] Frontend `type-check`/`build` pass.
- [ ] `/thu-vien` works anonymously with real albums/images.
- [ ] `/quan-tri/thu-vien` preserves all existing internal functionality (create/upload/delete).
- [ ] Anonymous mutation attempts return 401.
- [ ] No new visibility field, no new migration.
- [ ] Phases 1-6 (`/api/bai-viet`, `/api/van-ban`, `/api/su-kien`, `/api/cau-hoi-chinh-sach`, `/api/nhiem-vu`) remain fully functional, and `NhiemVu`'s `DE_XUAT` behavior remains byte-for-byte unchanged (per the frozen ADR).

## 19. Out of scope
- Global Search (the other explicitly-deferred item) — not part of this phase.
- Any change to `NhiemVu`'s DE_XUAT visibility rule (frozen per ADR).
- Any new visibility/status field on Media.
- Album/item editing UI (rename, re-caption) — internal page doesn't have this today either; not introduced here.
