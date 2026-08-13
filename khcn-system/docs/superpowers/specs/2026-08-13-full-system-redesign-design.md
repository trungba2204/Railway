# khcn-system — Full System Redesign: Design Specification

**Status:** Draft for review
**Date:** 2026-08-13
**Scope:** UI/UX redesign (all pages) + new domain modules + API contract for the entire system.

## 0. How to read this document

- Sections 1–26 are the **UI/UX specification** (design system + page-by-page specs), covering both the existing task-workflow module (NhiemVu/HoiDong/BaoCao) and new modules requested by the user (News, Documents, Calendar, Policy Q&A, Media, Search, User management, Department, Party cell).
- Section 27 is the **API contract** for every module — existing and new.
- Section 28 lists **new database entities** needed to support the new modules (existing 47-table schema is untouched except where noted).
- Section 29 is the **assumption log** — every business decision not derivable from the original PDF spec or explicit user answers is tagged `[ASSUMPTION]` here, per this project's rule against inventing business logic silently.
- **Not covered by this spec:** actual implementation. No code is written as part of this document.

**Reference site:** https://vr.com.vn/ was used only as a structural/UI-pattern reference (utility bar + flat nav, dual news card/list pattern, section-banded homepage, sidebar taxonomy, numbered pagination). No branding, logo, or content from that site is reused anywhere below.

---

## 1. Global Design System

Built on Tailwind CSS (no component library added — confirmed decision). A single theme source of truth lives in `tailwind.config.ts`; no hardcoded hex/px values in components.

Component primitives to build in `frontend/src/components/ui/`:
`Button`, `IconButton`, `Card`, `Badge` (status pill), `Table` (with built-in pagination footer + sort headers), form fields (`TextField`, `SelectField`, `DateField`, `TextArea`, `FileField` — all thin wrappers around React Hook Form controls), `Modal`, `Drawer`, `Breadcrumb`, `PageHeader` (title + description + action buttons row), `Tabs`, `EmptyState`, `Alert`, `Toast`, `Skeleton`, `Pagination`, `SearchBox`, `Avatar`, `StatusTimeline` (for workflow history).

Each component: single responsibility, documented props, no page-specific logic inside — pages compose these, never the other way around.

## 2. Color tokens

Palette family: **navy primary + red/orange accent** (confirmed direction — evokes Vietnamese state-enterprise/gov visual register without copying any specific brand).

| Token | Role | Example hex (placeholder — swap if brand guide provided) |
|---|---|---|
| `brand.900`…`brand.50` | Navy scale — header/nav background, primary buttons, links, headings | `#0B1E3D` → `#EAF0FA` |
| `accent.600`…`accent.100` | Red/orange scale — primary CTA, "needs action" badges, active nav indicator | `#C0361C` → `#FCE9E3` |
| `status.success` / `status.warning` / `status.danger` / `status.info` | Semantic — reused for all workflow statuses (task, report, document, article) | green/amber/red/blue, standard Tailwind-equivalent shades |
| `neutral.900`…`neutral.50` | Text, borders, backgrounds, disabled states | standard gray scale |

Rule: status colors are **semantic, not decorative** — the same `status.warning` token is used everywhere something is "pending review," regardless of module, so users learn the color language once.

`[ASSUMPTION]` Exact hex values are placeholders. If the user supplies an official brand/color guide later, only this token table changes — no component code changes required.

## 3. Typography

Single sans-serif family (system font stack or one self-hosted Vietnamese-diacritic-safe font — to be finalized at implementation time, not a design-blocking decision).

Type scale (Tailwind scale, 4 heading levels + 2 body sizes + 1 caption):

| Token | Usage |
|---|---|
| `text-3xl` / bold | Page title (PageHeader) |
| `text-xl` / semibold | Section heading, Card title |
| `text-lg` / semibold | Sub-section heading |
| `text-base` | Body text, form labels |
| `text-sm` | Table cells, secondary text |
| `text-xs` | Captions, timestamps, metadata |

Line-height and weight pairing fixed per token — never set ad hoc in a page.

## 4. Spacing

4px base unit, Tailwind default spacing scale used directly (`space-1`…`space-16`). Density target: **moderate-dense** — matches the reference site's information-dense convention (more content per screen than an airy consumer SaaS app) while keeping 44px minimum touch targets and readable line length (`max-w-prose` for long text blocks like article/document content).

Standard page padding: `px-4 md:px-8`, standard vertical rhythm between sections: `space-y-6`.

## 5. Header

Two-row structure (reference pattern, no reference content):
- **Utility bar** (`bg-brand-900`, `text-xs`): org name/unit label (left), user menu — avatar, name, role badge, logout (right). Hidden on mobile, folded into the drawer menu.
- **Primary bar** (`bg-white`, shadow on scroll): logo placeholder (left) + primary nav (center/left-aligned) + global SearchBox + notification icon (right, if applicable) + user avatar dropdown (right, mobile fallback for utility bar content).

## 6. Navigation

Flat, single-depth primary nav, **role-aware** — items not visible to the current user's role are hidden entirely (not just disabled), server-driven by the `/api/auth/me` permission payload (see §27).

Top-level items (confirmed modules): Trang chủ (Homepage) · Tin tức (News) · Văn bản (Documents) · Nhiệm vụ KHCN (existing task module — kept, re-skinned) · Lịch công tác (Calendar) · Hỏi đáp chính sách (Policy Q&A) · Thư viện (Media) · Quản trị (Admin — ADMIN role only, contains Users/Roles/Departments/Party cells).

No mega-menu; deeper taxonomy (news categories, document types) lives in a **persistent sidebar filter** on listing pages, per the reference pattern — not nested in the top nav.

## 7. Homepage

Section-banded composition (reference pattern), top → bottom:
1. Hero banner — rotating/static announcement banner (org-controlled content, not user-uploaded per-visit).
2. News teaser grid — 4–6 latest published articles, card layout (image + title + date + excerpt).
3. Quick-access tiles — role-aware shortcuts (e.g. "Nhiệm vụ của tôi", "Văn bản chờ duyệt", "Sự kiện sắp tới") — only tiles relevant to the user's role/pending items appear.
4. Upcoming calendar events — next 3–5 events, link to full Calendar.
5. Policy Q&A teaser — most recent 3 answered questions.
6. Footer.

## 8. News

- **List page**: sidebar category filter (persistent) + main content area switching between **grid** (default) and the reference site's **list-with-excerpt** view (toggle). Pagination at bottom (numbered + next arrow, per reference pattern).
- Card anatomy: thumbnail (fixed aspect ratio, consistent crop) → category badge → title (2-line clamp) → date → excerpt (2-line clamp).
- **Create/Edit form** (STAFF+): title, category, summary, rich-text content, cover image, additional media attachments. Status shown as read-only badge once submitted (workflow-driven, not directly editable — see §19).

## 9. Documents

- **List page**: sidebar filter by year/type/status, table view (not cards — documents are reference material, table suits scanning by số hiệu/ngày). Columns: Số hiệu, Trích yếu, Người ký, Ngày ban hành, Trạng thái, Actions.
- **Create/Edit form**: exactly the 5 business fields defined by the original spec — Năm, Số hiệu văn bản, Trích yếu văn bản, Người ký, Ngày ban hành — plus multi-file attachment upload (Văn bản đính kèm, 1–N files). No extra business fields invented (LoaiVanBan, CoQuanBanHanh, etc. remain out of scope per original constraint).
- `[ASSUMPTION]` Adding `Status` (Draft/Submitted/Approved/Rejected) to Document is a **new** technical/workflow field introduced by this redesign at the user's explicit request (§ answers), not part of the original 5 PDF-derived business fields — tracked as an addition to `VanBan`, alongside `ApprovedBy`, `ApprovedAt`, `RejectReason` as workflow metadata (technical, not business, fields).

## 10. Document detail

Header: Số hiệu + Trích yếu as title, status badge, action buttons (role-gated: Submit/Approve/Reject). Body: metadata table (Năm, Người ký, Ngày ban hành), attachment list (each with preview/download), and a `StatusTimeline` showing the approval history (who did what, when — sourced from audit log).

## 11. Calendar

Month-grid calendar view (primary) with a list-view toggle for accessibility/mobile. Events shown as colored blocks by type. Click event → detail popover (title, time, location, description, department if scoped). Create/Edit (MANAGER/ADMIN): title, description, start/end datetime, all-day toggle, location, optional department scope.

## 12. Policy Q&A (Hỏi đáp chính sách)

List of questions (newest first, or "answered" vs "open" filter tabs). Any authenticated user can post a question. Detail view shows the question + thread of answers from authorized responders (STAFF/REVIEWER/MANAGER/ADMIN). "Open" questions show an empty-state prompting a responder; answered questions show all answers chronologically.

## 13. Media

Gallery grid of albums (cover image + name + item count). Album detail: grid of images/videos with lightbox viewer. Upload (STAFF+): multi-file upload into an album, with optional captions. Media can additionally be referenced from a News article as a cover/inline image without duplicating the file (article stores a `MediaId` reference).

## 14. Search

Global `SearchBox` in header. Results page groups matches by module (News / Documents / Tasks / Policy Q&A) in labeled sections, each showing top N with a "see all N results in <module>" link that hands off to that module's filtered list page. No dedicated per-module search UI needed beyond existing list filters (global search covers cross-module discovery; list filters remain for in-module refinement).

## 15. User management

ADMIN-only. Table: name, username, email, department, role(s), status (active/locked), last login. Create/Edit form: profile fields + role assignment (multi-select if a user can hold multiple roles, else single-select — see §16) + department assignment + party cell assignment (optional). Lock/unlock action instead of hard delete (soft-delete pattern, consistent with `IsDeleted` convention already used).

## 16. Role & permission

Confirmed: keep the 5 existing roles (ADMIN, MANAGER, STAFF, REVIEWER, USER), enforce via `[Authorize(Roles=...)]` rather than building a new granular permission-table system. Admin screen: read-only view of the role → allowed-actions matrix (§27 authorization column, surfaced in UI) so admins understand what each role can do — not an editable permission builder (out of scope; would need the granular-permission redesign we explicitly deferred).

## 17. Department

CRUD (ADMIN/MANAGER): name, code, parent department (self-referencing FK for hierarchy, since `PhongBan` already models an org unit), description. List page: tree or indented table view reflecting hierarchy. Used as a reference field on User, CalendarEvent (optional scope), and reporting.

## 18. Party cell (Chi bộ) & Đảng ủy

Two-level hierarchy (confirmed): **Đảng ủy** (top) → **Chi bộ** (N per Đảng ủy) → **Đảng viên** (members, referencing `User`, independent of Department per confirmed answer). 

- Đảng ủy list/detail: name, list of child Chi bộ.
- Chi bộ list/detail: name, parent Đảng ủy, secretary (Bí thư), member list with role-in-cell (Bí thư/Phó bí thư/Đảng viên), member count.
- Member management: add/remove User to/from a Chi bộ, assign in-cell role.

## 19. Approval workflow

Two workflow instances, same pattern, different entities:

**Document workflow** (confirmed 3-state): `Draft → Submitted → Approved` or `Draft → Submitted → Rejected → Draft` (rejection returns to Draft with a reason, resubmittable). Actions: `Submit` (creator), `Approve`/`Reject` (REVIEWER/MANAGER/ADMIN only).

**News workflow** (confirmed 3-state, same shape): `Draft → Submitted → Published` or `→ Rejected → Draft`. Actions: `Submit` (author), `Approve→Published`/`Reject` (REVIEWER/MANAGER/ADMIN).

Both reuse the existing `BaoCaoController` submit/approve pattern already proven in the codebase — no new workflow engine, just the same state-machine shape applied to two more entities. Every transition writes an `AuditLog` entry (existing table/mechanism) — this is how `StatusTimeline` (§10) is populated.

## 20. Login

Single-column centered card, org name/logo placeholder above the form, username + password fields, no self-registration (accounts provisioned by ADMIN — matches current `AuthController` design, no signup endpoint). Error state: inline message on invalid credentials, no field-level distinction (don't reveal which field was wrong).

## 21. Admin pages

Grouped under `/admin` (ADMIN role only, route-guarded): Users, Roles overview (read-only matrix per §16), Departments, Party cells (Đảng ủy/Chi bộ), Audit log viewer (existing `AuditLogController` gets a UI — currently API-only per the audit). Consistent shell: sidebar sub-nav within the admin section (only place in the app using a sidebar, since it's a distinct dense-tool context).

## 22. Footer

Single consolidated block (reference pattern — not sprawling multi-column): org name/address, contact (phone/email), a copyright/version line. No social icons (not applicable to an internal enterprise system, unlike the public reference site).

## 23. Responsive design

Breakpoints: Tailwind defaults (`sm`/`md`/`lg`/`xl`). Mobile (`<md`): primary nav collapses into a hamburger-triggered drawer (utility bar content folds into the same drawer), tables switch to stacked card rows, calendar defaults to list view, sidebar filters collapse into a filter drawer/sheet triggered by a button. Desktop (`≥lg`): full multi-column layouts as specified per page.

## 24. Loading states

`Skeleton` components matching the shape of the content being loaded (skeleton table rows for lists, skeleton card for detail headers) — no spinner-only loading for content areas. Button-level loading uses an inline spinner + disabled state for the specific button clicked (not a full-page blocker) for actions like Save/Submit/Approve.

## 25. Empty states

`EmptyState` component: icon + short message + primary action when applicable (e.g. "Chưa có văn bản nào" + "Tạo văn bản mới" button for users with create permission, message-only for users without). Used consistently across every list/table when zero results (distinct from zero-results-from-filter, which shows a "no results match your filter, clear filters" variant instead).

## 26. Error states

- **Page-level** (e.g. 404, 403 on direct navigation to a route the role can't access): centered message + icon + "back to homepage" link, using the same shell (header/footer stay visible for wayfinding).
- **Form-level**: field errors inline below each field (React Hook Form + zod-equivalent client validation mirroring backend FluentValidation rules), a summary `Alert` at the top of the form for server-side errors that aren't field-specific.
- **Toast**: transient errors (failed action, network error) surfaced via `Toast`, using the standard error envelope's `message` field (§27) directly — never a raw stack trace or raw HTTP status shown to the user.

---

## 27. API Contract

### 27.0 Global conventions (apply to every endpoint below unless noted)

- **Base URL**: `${VITE_API_BASE_URL}/api` (env-driven — fixes the currently hardcoded `localhost:5000`).
- **Auth header**: `Authorization: Bearer <jwt>` for every endpoint except `POST /auth/login`.
- **Pagination** (all list endpoints): request query params `page` (1-based, default 1), `pageSize` (default 20, max 100). Response shape:
  ```json
  { "items": [ /* T[] */ ], "totalCount": 0, "page": 1, "pageSize": 20 }
  ```
- **Success envelope** (non-list): return the resource/DTO directly (no extra wrapper) for `GET`/`POST`/`PUT` — matches current codebase convention (confirmed as "well-synced," no change needed there).
- **Error envelope** (all non-2xx):
  ```json
  { "success": false, "message": "Human-readable message", "code": "MACHINE_READABLE_CODE", "errors": [ { "field": "fieldName", "message": "..." } ] }
  ```
  `errors[]` populated for 400 validation failures, empty otherwise.
- **Standard status codes**: `200` OK, `201` Created (POST creating a resource), `204` No Content (DELETE), `400` validation/bad request, `401` missing/invalid token, `403` authenticated but role/permission denied, `404` not found, `409` invalid state transition (e.g. approving an already-approved document).
- **Roles**: `ADMIN`, `MANAGER`, `STAFF`, `REVIEWER`, `USER` (existing 5, unchanged).

### 27.1 Auth (existing — fix only)

| | |
|---|---|
| METHOD/ENDPOINT | `POST /api/auth/login` |
| REQUEST | `{ "username": string, "password": string }` |
| RESPONSE | `{ "token": string, "expiresIn": number, "user": CurrentUserDto }` |
| AUTHORIZATION | None |
| ERROR | `401 INVALID_CREDENTIALS` |

`[FIX]` FE `LoginResponse` type currently omits `user` — must be added to match actual BE response (audit finding).

| | |
|---|---|
| METHOD/ENDPOINT | `GET /api/auth/me` |
| REQUEST | — |
| RESPONSE | `CurrentUserDto { id, username, fullName, roles: string[], permissions: string[], departmentId, partyCellId }` |
| AUTHORIZATION | Any authenticated user |
| ERROR | `401 UNAUTHORIZED` |

`[NEW]` `permissions` field added to drive role-aware nav (§6) — derived server-side from role, not a new permission-table system.

### 27.2 NhiemVu / HoiDong / BaoCao / Files / AuditLog (existing)

No endpoint shape changes — audit found these well-synced. Cross-cutting fixes only:
- Add `[Authorize(Roles=...)]` per the matrix below.
- Add `page`/`pageSize` to all list `GET` endpoints, response wrapped per §27.0.
- Replace ad hoc error returns with the standard envelope.

| Endpoint | Roles allowed |
|---|---|
| `GET/POST /api/nhiem-vu`, `PUT /api/nhiem-vu/{id}` | STAFF, MANAGER, ADMIN (write); all authenticated (read) |
| `POST /api/nhiem-vu/{id}/change-status` | MANAGER, ADMIN |
| `GET /api/hoidong*` | all authenticated |
| `POST/PUT/DELETE /api/hoidong*` (create/member mgmt/conclude) | MANAGER, ADMIN |
| `GET /api/baocao*` | all authenticated (own + assigned) |
| `POST/PUT /api/baocao` | STAFF, MANAGER, ADMIN |
| `PUT /api/baocao/{id}/submit` | creator (STAFF+) |
| `PUT /api/baocao/{id}/approve` | REVIEWER, MANAGER, ADMIN — `[FIX]` currently unrestricted (audit finding: security gap) |
| `GET/POST/DELETE /api/files*` | all authenticated (read); STAFF+ (upload/delete own) |
| `GET /api/audit-log` | MANAGER, ADMIN |

### 27.3 News (new)

| | |
|---|---|
| `GET /api/news` | list, filters: `categoryId`, `status`, `q`; RESPONSE: paginated `ArticleSummaryDto[]`; AUTH: public list shows only `Published`; STAFF+ can pass `status` to see own Draft/Submitted/Rejected; ERROR: `400` invalid filter |
| `GET /api/news/{id}` | RESPONSE: `ArticleDetailDto`; AUTH: public if Published, else author/REVIEWER+/ADMIN only; ERROR: `404`, `403` |
| `POST /api/news` | REQUEST: `{ title, categoryId, summary, content, coverMediaId?, mediaIds?: number[] }`; RESPONSE: `ArticleDetailDto` (status=Draft); AUTH: STAFF+; ERROR: `400` validation |
| `PUT /api/news/{id}` | REQUEST: same shape, partial; AUTH: author (own, while Draft/Rejected) or ADMIN; ERROR: `409` if not editable in current status |
| `POST /api/news/{id}/submit` | AUTH: author; ERROR: `409` if not Draft/Rejected |
| `POST /api/news/{id}/approve` | REQUEST: none; AUTH: REVIEWER, MANAGER, ADMIN; ERROR: `409` if not Submitted |
| `POST /api/news/{id}/reject` | REQUEST: `{ reason: string }`; AUTH: REVIEWER, MANAGER, ADMIN; ERROR: `409`, `400` (reason required) |
| `DELETE /api/news/{id}` | AUTH: author (Draft only) or ADMIN; ERROR: `409` if Published |
| `GET /api/news/categories` | RESPONSE: `ArticleCategoryDto[]`; AUTH: public |
| `POST/PUT/DELETE /api/news/categories/{id}` | AUTH: ADMIN |

### 27.4 Documents (extends existing `VanBan`)

| | |
|---|---|
| `GET /api/documents` | filters: `year`, `status`, `q`; paginated `DocumentSummaryDto[]`; AUTH: all authenticated |
| `GET /api/documents/{id}` | `DocumentDetailDto` incl. attachments[] + status timeline; AUTH: all authenticated; ERROR: `404` |
| `POST /api/documents` | REQUEST: `{ nam, soHieuVanBan, trichYeuVanBan, nguoiKy, ngayBanHanh, attachmentFileIds?: number[] }`; AUTH: STAFF+; ERROR: `400` |
| `PUT /api/documents/{id}` | same shape partial; AUTH: creator (Draft/Rejected) or ADMIN; ERROR: `409` |
| `POST /api/documents/{id}/submit` | AUTH: creator; ERROR: `409` |
| `POST /api/documents/{id}/approve` | AUTH: REVIEWER, MANAGER, ADMIN; ERROR: `409` |
| `POST /api/documents/{id}/reject` | REQUEST: `{ reason }`; AUTH: REVIEWER, MANAGER, ADMIN; ERROR: `409`, `400` |
| `POST /api/documents/{id}/attachments` | multipart `file`; AUTH: creator/ADMIN; RESPONSE: `AttachmentDto`; ERROR: `400` unsupported type |
| `DELETE /api/documents/{id}/attachments/{attachmentId}` | AUTH: creator (Draft)/ADMIN |

### 27.5 Calendar (new)

| | |
|---|---|
| `GET /api/calendar/events` | filters: `from`, `to`, `departmentId?`; RESPONSE: `CalendarEventDto[]` (not paginated — bounded by date range); AUTH: all authenticated |
| `GET /api/calendar/events/{id}` | AUTH: all authenticated; ERROR: `404` |
| `POST /api/calendar/events` | REQUEST: `{ title, description?, startAt, endAt, isAllDay, location?, departmentId? }`; AUTH: MANAGER, ADMIN; ERROR: `400` (endAt < startAt) |
| `PUT /api/calendar/events/{id}` | AUTH: creator/MANAGER/ADMIN |
| `DELETE /api/calendar/events/{id}` | AUTH: creator/MANAGER/ADMIN |

### 27.6 Policy Q&A (new)

| | |
|---|---|
| `GET /api/policy-questions` | filters: `status(Open/Answered)`, `q`; paginated; AUTH: all authenticated |
| `GET /api/policy-questions/{id}` | incl. `answers[]`; AUTH: all authenticated; ERROR: `404` |
| `POST /api/policy-questions` | REQUEST: `{ title, content }`; AUTH: all authenticated (USER+) |
| `POST /api/policy-questions/{id}/answers` | REQUEST: `{ content }`; AUTH: STAFF, REVIEWER, MANAGER, ADMIN; sets question status to Answered |
| `DELETE /api/policy-questions/{id}` | AUTH: author (if no answers yet)/ADMIN |

### 27.7 Media (new)

| | |
|---|---|
| `GET /api/media/albums` | paginated `MediaAlbumDto[]`; AUTH: all authenticated |
| `GET /api/media/albums/{id}` | incl. `items: MediaItemDto[]`; AUTH: all authenticated; ERROR: `404` |
| `POST /api/media/albums` | REQUEST: `{ name, description? }`; AUTH: STAFF+ |
| `POST /api/media/albums/{id}/items` | multipart `files[]`, form field `captions[]?`; AUTH: STAFF+ (own album)/ADMIN; RESPONSE: `MediaItemDto[]`; ERROR: `400` unsupported type/size |
| `DELETE /api/media/items/{id}` | AUTH: uploader/ADMIN |

### 27.8 Search (new)

| | |
|---|---|
| `GET /api/search` | query: `q`, optional `modules[]` filter; RESPONSE: `{ news: ArticleSummaryDto[], documents: DocumentSummaryDto[], tasks: NhiemVuSummaryDto[], policyQuestions: PolicyQuestionSummaryDto[] }` — top 5 per module, each with `totalCount` for "see all" links; AUTH: all authenticated (each sub-list still respects that module's own read authorization — e.g. non-published news/documents user can't see are excluded); ERROR: `400` if `q` empty |

### 27.9 User management (new controller over existing `User` entity)

| | |
|---|---|
| `GET /api/users` | filters: `departmentId`, `roleId`, `q`; paginated `UserSummaryDto[]`; AUTH: ADMIN |
| `GET /api/users/{id}` | `UserDetailDto`; AUTH: ADMIN or self |
| `POST /api/users` | REQUEST: `{ username, fullName, email, departmentId?, partyCellId?, roleIds: number[], initialPassword }`; AUTH: ADMIN; ERROR: `409` username taken |
| `PUT /api/users/{id}` | AUTH: ADMIN or self (self: profile fields only, not roles/status) |
| `POST /api/users/{id}/lock` / `POST /api/users/{id}/unlock` | AUTH: ADMIN |
| `PUT /api/users/{id}/roles` | REQUEST: `{ roleIds: number[] }`; AUTH: ADMIN |

### 27.10 Department (new controller over existing `PhongBan` entity)

| | |
|---|---|
| `GET /api/departments` | tree or flat+`parentId`; AUTH: all authenticated |
| `POST/PUT/DELETE /api/departments/{id}` | AUTH: ADMIN, MANAGER; `DELETE` blocked (`409`) if department has users/children |

### 27.11 Party cell (new)

| | |
|---|---|
| `GET /api/dang-uy` | AUTH: all authenticated |
| `POST/PUT/DELETE /api/dang-uy/{id}` | AUTH: ADMIN |
| `GET /api/chi-bo?dangUyId=` | AUTH: all authenticated |
| `GET /api/chi-bo/{id}` | incl. `members: PartyCellMemberDto[]`; AUTH: all authenticated |
| `POST/PUT/DELETE /api/chi-bo/{id}` | AUTH: ADMIN, MANAGER |
| `POST /api/chi-bo/{id}/members` | REQUEST: `{ userId, roleInCell }`; AUTH: ADMIN, MANAGER |
| `DELETE /api/chi-bo/{id}/members/{userId}` | AUTH: ADMIN, MANAGER |

---

## 28. New database entities (additive — existing 47-table schema unchanged except `VanBan` addition noted)

| Entity | Key relationships | Notes |
|---|---|---|
| `Article` | `CategoryId → ArticleCategory`, `AuthorId → User`, `CoverMediaId → MediaItem` (nullable) | Status enum (Draft/Submitted/Published/Rejected) |
| `ArticleCategory` | — | flat list, not hierarchical (no requirement surfaced for nesting) |
| `ArticleMedia` | `ArticleId → Article`, `MediaId → MediaItem` | junction, N-N (article can embed multiple media beyond cover) |
| `VanBan` (existing, extended) | unchanged FKs | **add**: `Status`, `ApprovedBy → User` (nullable), `ApprovedAt` (nullable), `RejectReason` (nullable) — technical/workflow fields, not new business fields |
| `CalendarEvent` | `CreatedBy → User`, `DepartmentId → PhongBan` (nullable) | — |
| `PolicyQuestion` | `AskedBy → User` | Status enum (Open/Answered) |
| `PolicyAnswer` | `QuestionId → PolicyQuestion`, `AnsweredBy → User` | 1-N from Question |
| `MediaAlbum` | `CoverMediaId → MediaItem` (nullable) | — |
| `MediaItem` | `AlbumId → MediaAlbum` (nullable — standalone items allowed for article-only uploads), `UploadedBy → User` | distinct from existing `TaiLieuDinhKem`/file-upload table, which stays scoped to task/report attachments |
| `DangUy` | — | top of party hierarchy |
| `ChiBo` | `DangUyId → DangUy` | |
| `ChiBoThanhVien` | `ChiBoId → ChiBo`, `UserId → User` | junction with `RoleInCell` enum (Secretary/DeputySecretary/Member); independent of `PhongBan` per confirmed answer |

`PhongBan` (existing) gains a self-referencing `ParentDepartmentId` (nullable) to support hierarchy (§17) — additive, nullable, no migration risk to existing rows.

---

## 29. Assumption log

| # | Assumption | Reason |
|---|---|---|
| A1 | Exact color hex values are placeholders pending an official brand guide | User confirmed direction (navy+red) but no exact codes supplied |
| A2 | `VanBan` gains `Status`/`ApprovedBy`/`ApprovedAt`/`RejectReason` as workflow metadata, extending beyond the original PDF-derived 5 business fields | Explicit user request in this redesign; original constraint was scoped to the initial PDF-only build |
| A3 | News category taxonomy is flat (no nested categories) | No nesting requirement surfaced; simplest structure that satisfies "sidebar filter" pattern |
| A4 | Party cell membership is independent of Department (a user's Chi bộ and Phòng ban are separate assignments) | Explicit user answer |
| A5 | Document and News approval both reuse the exact 3-state shape already proven by `BaoCao` (Draft/Submitted → Approved-or-Rejected) rather than a new workflow engine | Explicit user answer + YAGNI (no multi-level approval requested) |
| A6 | Search is authenticated-only (no anonymous/public search) — consistent with the rest of the app requiring login | Not explicitly asked; flagged for confirmation |
| A7 | `MediaItem` is a new entity distinct from the existing task/report `TaiLieuDinhKem` file-attachment mechanism, since Media is a public-facing gallery concept vs. internal workflow attachments | Reasonable separation of concerns; flagged for confirmation |

---

**Next step:** please review this spec (especially §29 assumptions and the API contract in §27) and flag anything to change. Once approved, this becomes the input to an implementation plan (via the writing-plans skill) — implementation will still need to be broken into the sub-project sequence agreed earlier (design system/shell first, then News, Org structure, Documents, Calendar/Search), since this spec covers the full target state but is too large to implement as one plan.
