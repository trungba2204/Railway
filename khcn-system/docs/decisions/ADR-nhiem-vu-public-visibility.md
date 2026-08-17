# ADR: Public visibility of `NhiemVu.TrangThai == DE_XUAT`

**Status:** UNDECIDED — implementation frozen pending business owner confirmation
**Date:** 2026-08-17

## Current behavior (unchanged by this ADR)

`GET /api/nhiem-vu` and `GET /api/nhiem-vu/{id}` hide records where `TrangThai == "DE_XUAT"` from anonymous (unauthenticated) callers:

- `backend/src/Infrastructure/Services/NhiemVuService.cs:23` — `GetAllAsync` excludes `DE_XUAT` when `!includeUnpublished`.
- `backend/src/Infrastructure/Services/NhiemVuService.cs:62` — `GetByIdAsync` returns `null` (→ 404) for a `DE_XUAT` record when `!includeUnpublished`.
- All other statuses (`DANG_THUC_HIEN`, `DA_NGHIEM_THU_TCT`, `HOAN_THANH`, `KHONG_HOAN_THANH_CHU_QUAN`, `KHONG_HOAN_THANH_KHACH_QUAN`, `HUY`) remain visible to anonymous callers.
- `tongKinhPhi` (budget) is redacted to `null` for anonymous callers on the detail endpoint regardless of status.
- Any authenticated caller (any role) sees everything, unfiltered — this part is unaffected by the open question below.

This behavior was introduced as an implementer interpretation, analogous to `VanBan.NHAP` being hidden from anonymous users, without a corresponding design-spec document (unlike News/Documents/Calendar, each of which has one).

## Evidence reviewed

A full repository audit was performed (entity/DTO/service/controller code, frontend status maps, `database/seed.sql`, `database.sql` schema comments, `docs/business-analysis.md`, all `docs/superpowers/specs/*.md` phase specs, `SETUP_GUIDE.md`, `README_VI.md`). Summary of findings:

- **No file — code comment, spec, or documentation — contains an explicit business-rule statement** that `DE_XUAT` NhiemVu records must or must not be publicly visible.
- `docs/business-analysis.md:219` explicitly flags that the entire `TrangThai` state-machine list is itself `[ASSUMPTION]` — synthesized from scattered PDF milestones, not a literal table in the original source document.
- `docs/business-analysis.md:212` (PDF-sourced) states the real-world annual task cycle: *"...phê duyệt danh mục trước 01/7 → công khai 01/7-01/8..."* — i.e., a task catalog becomes "công khai" (public) only *after* catalog approval, which occurs after the proposal (`DeXuat`) stage. This is **suggestive** of DE_XUAT-not-yet-public but describes a specific real-world annual publication event, not this API's anonymous-access rule — it does not establish the rule.
- `SearchService.cs`'s task query has no `TrangThai` filter at all, but the entire Search endpoint is `[Authorize]`-gated, so this has never been reachable by anonymous users — it is not usable as precedent either way.
- No seed data row currently sits at `DE_XUAT`, and no seed annotation characterizes it as more or less internal than other statuses.
- `VanBan.NHAP` is precedent only, not proof, and is **structurally different**: VanBan's actual rule is an *allow-list* (only `DA_DUYET` is visible, everything else including `NHAP` is hidden), while the NhiemVu interpretation under audit is a *block-list* (only `DE_XUAT` is hidden, six other statuses are visible). The shapes don't even match, independent of whether the outcome happens to be correct.
- No phase-spec document for NhiemVu's public exposure exists anywhere in `docs/superpowers/specs/`.

Full evidence log with exact file:line citations is preserved in this session's prior audit report (not duplicated here to keep this ADR short — see conversation history or re-run the audit if a permanent copy is needed).

## Conclusion

**The business rule remains UNDECIDED.** The available sources do not conclusively establish whether `DE_XUAT` should be publicly visible. No implementation change is authorized until the business owner explicitly confirms the intended behavior.

## Next steps (not authorized to execute yet)

Once the business owner confirms the intended rule, update:
- `backend/src/Infrastructure/Services/NhiemVuService.cs` (`GetAllAsync`/`GetByIdAsync` filters)
- `backend/tests/KHCN.UnitTests/Services/NhiemVuServiceTests.cs` (tests asserting the filter behavior)
- `frontend/src/pages/Public/TasksPage.tsx` / `TasksDetailPage.tsx` (status-tab lists and their comments)

No other file is expected to require changes for this decision alone.
