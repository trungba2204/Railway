# Public User Site — Phase 2 (Documents) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend the public site with a Documents (`VanBan`) section — public list and detail pages, including publication-gated attachment access — sharing the existing backend and MySQL database, with zero new tables, zero new workflow states, and zero changes to existing internal authorization behavior.

**Architecture:** Backend: add an `includeUnpublished` parameter to `VanBanService.GetAllAsync`/`GetByIdAsync` (VanBan currently has no visibility filtering at all), computed in the controller as `User.Identity?.IsAuthenticated == true` so every existing authenticated caller keeps seeing everything unchanged, and only anonymous callers are filtered to `DA_DUYET`-only; remove `VanBanController`'s class-level `[Authorize]`; add two new anonymous, publication-gated attachment endpoints on `VanBanController` that compose the existing `IFileAttachmentService` methods with zero new storage/streaming code. Frontend: relocate internal Documents management to `/quan-tri/van-ban*` (same pattern as News in Phase 1), then add public `/van-ban` and `/van-ban/:id` pages consuming the same `vanBanService`.

**Tech Stack:** ASP.NET Core 8, EF Core + Pomelo MySQL, xUnit + EF InMemory; React 18 + TypeScript + Vite, React Router, TanStack Query, Tailwind.

**Spec:** `khcn-system/docs/superpowers/specs/2026-08-17-public-site-phase2-design.md`

## Global Constraints

- No new database tables, columns, or migrations.
- No new workflow states — reuse `VanBan`'s existing `NHAP → CHO_DUYET → DA_DUYET` / `TU_CHOI` states exactly.
- No document category concept (none exists; not being added).
- `Create`/`Update`/`Submit`/`Approve`/`Reject` keep their exact current `[Authorize(Roles=...)]` attributes, byte-for-byte unchanged.
- Every existing authenticated caller (any role) must continue to see exactly what they see today via `VanBanController` — only anonymous callers get the new `DA_DUYET`-only filter (this is a deliberate departure from `BaiViet`'s role-gated pattern; see spec A1).
- No new file-storage/streaming code — the new attachment endpoints must compose the existing `IFileAttachmentService.GetByEntityAsync`/`GetDownloadInfoAsync` methods, not reimplement them.
- Attachment download must never rely on `fileId` existence alone — always re-verify the parent document is `DA_DUYET` AND that the `fileId` actually belongs to that document.
- No changes to the shared `/api/files` (`FileUploadController`) — it stays exactly as-is, still fully authenticated, for all entity types.
- No changes to `VanBanDinhKem` (confirmed dead code).
- No Calendar, Policy Q&A, Media, or Search work in this phase.

---

### Task 1: Backend — visibility filtering on `VanBanService`/`VanBanController`, plus unit tests

**Files:**
- Modify: `backend/src/Application/Services/Interfaces/IVanBanService.cs`
- Modify: `backend/src/Infrastructure/Services/VanBanService.cs`
- Modify: `backend/src/API/Controllers/VanBanController.cs`
- Modify: `backend/tests/KHCN.UnitTests/Services/VanBanServiceTests.cs`

**Interfaces:**
- Consumes: nothing new from other tasks.
- Produces: `IVanBanService.GetAllAsync(short? nam, string? status, bool includeUnpublished)` and `GetByIdAsync(long id, bool includeUnpublished)` — Task 2's public attachment endpoints will call `GetByIdAsync(id, includeUnpublished: false)` to check parent visibility, so this exact signature must be in place before Task 2 starts.

- [ ] **Step 1: Write the failing/new unit tests** — replace the 3 existing tests' call sites where signatures change, and add new ones. Full new contents of `backend/tests/KHCN.UnitTests/Services/VanBanServiceTests.cs`:

```csharp
using Microsoft.EntityFrameworkCore;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class VanBanServiceTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    private static VanBan SeedDocument(KhcnDbContext db, long id = 1, string status = "NHAP")
    {
        var v = new VanBan
        {
            Id = id,
            Nam = 2026,
            SoHieuVanBan = "001/QĐ",
            TrichYeuVanBan = "Test",
            NguoiKy = "A",
            NgayBanHanh = DateTime.UtcNow,
            TrangThai = status,
        };
        db.VanBan.Add(v);
        db.SaveChanges();
        return v;
    }

    [Fact]
    public async Task Submit_Then_Approve_SetsApproverAndDate()
    {
        var db = NewDb();
        SeedDocument(db);
        var service = new VanBanService(db);

        await service.SubmitAsync(1);
        var (success, _, status) = await service.ApproveAsync(1, approverId: 42);

        Assert.True(success);
        Assert.Equal("DA_DUYET", status);

        var doc = await service.GetByIdAsync(1, includeUnpublished: true);
        Assert.NotNull(doc!.NgayDuyet);
    }

    [Fact]
    public async Task Reject_RequiresPendingState()
    {
        var db = NewDb();
        SeedDocument(db, status: "NHAP");
        var service = new VanBanService(db);

        var (success, error, _) = await service.RejectAsync(1, "not ready");

        Assert.False(success);
        Assert.NotNull(error);
    }

    [Fact]
    public async Task Update_BlockedAfterSubmission()
    {
        var db = NewDb();
        SeedDocument(db, status: "CHO_DUYET");
        var service = new VanBanService(db);

        var updated = await service.UpdateAsync(1, new KHCN.Application.DTOs.VanBanCreateRequest
        {
            Nam = 2026,
            SoHieuVanBan = "changed",
            TrichYeuVanBan = "changed",
            NguoiKy = "changed",
            NgayBanHanh = DateTime.UtcNow,
        });

        Assert.False(updated);
    }

    [Fact]
    public async Task GetAllAsync_AnonymousOnlySeesDaDuyet()
    {
        var db = NewDb();
        SeedDocument(db, id: 1, status: "NHAP");
        SeedDocument(db, id: 2, status: "CHO_DUYET");
        SeedDocument(db, id: 3, status: "DA_DUYET");
        SeedDocument(db, id: 4, status: "TU_CHOI");
        var service = new VanBanService(db);

        var result = await service.GetAllAsync(nam: null, status: null, includeUnpublished: false);

        Assert.Single(result);
        Assert.Equal(3, result[0].Id);
        Assert.Equal("DA_DUYET", result[0].TrangThai);
    }

    [Fact]
    public async Task GetAllAsync_AuthenticatedSeesEverything()
    {
        var db = NewDb();
        SeedDocument(db, id: 1, status: "NHAP");
        SeedDocument(db, id: 2, status: "CHO_DUYET");
        SeedDocument(db, id: 3, status: "DA_DUYET");
        SeedDocument(db, id: 4, status: "TU_CHOI");
        var service = new VanBanService(db);

        var result = await service.GetAllAsync(nam: null, status: null, includeUnpublished: true);

        Assert.Equal(4, result.Count);
    }

    [Fact]
    public async Task GetByIdAsync_AnonymousHidesNonPublished()
    {
        var db = NewDb();
        SeedDocument(db, id: 1, status: "NHAP");
        var service = new VanBanService(db);

        var result = await service.GetByIdAsync(1, includeUnpublished: false);

        Assert.Null(result);
    }

    [Fact]
    public async Task GetByIdAsync_AnonymousShowsPublished()
    {
        var db = NewDb();
        SeedDocument(db, id: 1, status: "DA_DUYET");
        var service = new VanBanService(db);

        var result = await service.GetByIdAsync(1, includeUnpublished: false);

        Assert.NotNull(result);
        Assert.Equal("DA_DUYET", result!.TrangThai);
    }

    [Fact]
    public async Task GetByIdAsync_AuthenticatedSeesNonPublished()
    {
        var db = NewDb();
        SeedDocument(db, id: 1, status: "NHAP");
        var service = new VanBanService(db);

        var result = await service.GetByIdAsync(1, includeUnpublished: true);

        Assert.NotNull(result);
    }
}
```

- [ ] **Step 2: Update `IVanBanService.cs`**

```csharp
using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IVanBanService
{
    Task<List<VanBanListDto>> GetAllAsync(short? nam, string? status, bool includeUnpublished);
    Task<VanBanDto?> GetByIdAsync(long id, bool includeUnpublished);
    Task<VanBanDto> CreateAsync(VanBanCreateRequest request, long currentUserId);
    Task<bool> UpdateAsync(long id, VanBanCreateRequest request);
    Task<(bool Success, string? Error, string? TrangThai)> SubmitAsync(long id);
    Task<(bool Success, string? Error, string? TrangThai)> ApproveAsync(long id, long approverId);
    Task<(bool Success, string? Error, string? TrangThai)> RejectAsync(long id, string lyDo);
}
```

- [ ] **Step 3: Update `VanBanService.cs`'s `GetAllAsync` and `GetByIdAsync`**

Replace the two methods:

```csharp
    public async Task<List<VanBanListDto>> GetAllAsync(short? nam, string? status, bool includeUnpublished)
    {
        var query = _db.VanBan.AsNoTracking().Where(v => !v.IsDeleted);

        if (!includeUnpublished)
            query = query.Where(v => v.TrangThai == "DA_DUYET");

        if (nam.HasValue)
            query = query.Where(v => v.Nam == nam);

        if (!string.IsNullOrEmpty(status))
            query = query.Where(v => v.TrangThai == status);

        return await query
            .OrderByDescending(v => v.NgayBanHanh)
            .Select(v => new VanBanListDto
            {
                Id = v.Id,
                Nam = v.Nam,
                SoHieuVanBan = v.SoHieuVanBan,
                TrichYeuVanBan = v.TrichYeuVanBan,
                NguoiKy = v.NguoiKy,
                NgayBanHanh = v.NgayBanHanh,
                TrangThai = v.TrangThai,
            })
            .ToListAsync();
    }

    public async Task<VanBanDto?> GetByIdAsync(long id, bool includeUnpublished)
    {
        var v = await _db.VanBan.AsNoTracking()
            .Include(x => x.NguoiDuyet)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

        if (v == null) return null;
        if (!includeUnpublished && v.TrangThai != "DA_DUYET") return null;

        return new VanBanDto
        {
            Id = v.Id,
            Nam = v.Nam,
            SoHieuVanBan = v.SoHieuVanBan,
            TrichYeuVanBan = v.TrichYeuVanBan,
            NguoiKy = v.NguoiKy,
            NgayBanHanh = v.NgayBanHanh,
            TrangThai = v.TrangThai,
            NguoiDuyetHoTen = v.NguoiDuyet?.HoTen,
            NgayDuyet = v.NgayDuyet,
            LyDoTuChoi = v.LyDoTuChoi,
            CreatedAt = v.CreatedAt,
            UpdatedAt = v.UpdatedAt,
        };
    }
```

Also update `CreateAsync`'s internal call site (it calls `GetByIdAsync(v.Id)`):

```csharp
        return (await GetByIdAsync(v.Id, includeUnpublished: true))!;
```

- [ ] **Step 4: Update `VanBanController.cs`**

Remove the class-level `[Authorize]`, add the visibility computation, update `GetAll`/`GetById`:

```csharp
[ApiController]
[Route("api/van-ban")]
public class VanBanController : ControllerBase
{
    private readonly IVanBanService _vanBanService;
    private readonly ICurrentUserService _currentUserService;

    public VanBanController(IVanBanService vanBanService, ICurrentUserService currentUserService)
    {
        _vanBanService = vanBanService;
        _currentUserService = currentUserService;
    }

    private bool IncludeUnpublished => User.Identity?.IsAuthenticated == true;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] short? nam, [FromQuery] string? status)
    {
        return Ok(await _vanBanService.GetAllAsync(nam, status, IncludeUnpublished));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _vanBanService.GetByIdAsync(id, IncludeUnpublished);
        return dto == null ? NotFound() : Ok(dto);
    }

    // Create, Update, Submit, Approve, Reject: UNCHANGED, keep exact existing attributes and bodies
```

(The rest of the file — `Create`, `Update`, `Submit`, `Approve`, `Reject` — is not modified at all; only remove the class-level `[Authorize]` line and update the two GET actions as shown.)

- [ ] **Step 5: Build and run the full backend test suite**

Run: `cd backend && dotnet build && dotnet test`
Expected: build succeeds; all tests pass, including the 8 `VanBanServiceTests` (3 existing behavior-preserved + 5 new) and no regressions in any other test file (30 pre-existing + 8 = 38, minus the 3 replaced signatures = still 30 + 5 new = 35... count precisely from actual output, the exact number is not the point — zero failures is).

- [ ] **Step 6: Real E2E verification against the running backend**

With the backend running (`dotnet run` from `backend/src/API`), using real seeded credentials from `database/seed.sql` (e.g. `staff.httqt`/`staff123`, `reviewer1`/`reviewer123`):

```bash
TOKEN_STAFF=$(curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"username":"staff.httqt","password":"staff123"}' | jq -r .token)
TOKEN_REVIEWER=$(curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"username":"reviewer1","password":"reviewer123"}' | jq -r .token)

# Create -> NHAP, anonymous cannot see it
ID=$(curl -s -X POST http://localhost:5000/api/van-ban -H "Authorization: Bearer $TOKEN_STAFF" -H "Content-Type: application/json" \
  -d '{"nam":2026,"soHieuVanBan":"P2-TEST/QD","trichYeuVanBan":"Phase 2 test doc","nguoiKy":"Tester","ngayBanHanh":"2026-08-17"}' | jq -r .id)
curl -s http://localhost:5000/api/van-ban | jq --arg id "$ID" '[.[] | select(.id == ($id|tonumber))] | length'   # authenticated (has token via this call itself if run with -H, but this curl has none) -- run this WITHOUT any Authorization header:
curl -s http://localhost:5000/api/van-ban | jq --arg id "$ID" '[.[] | select(.id == ($id|tonumber))] | length'    # expect 0 (anonymous)
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5000/api/van-ban/$ID                                     # expect 404 (anonymous)

# Authenticated (any role) still sees it -- proves internal behavior unchanged
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5000/api/van-ban/$ID -H "Authorization: Bearer $TOKEN_STAFF"  # expect 200

# Submit -> CHO_DUYET, still hidden from anonymous
curl -s -X POST http://localhost:5000/api/van-ban/$ID/submit -H "Authorization: Bearer $TOKEN_STAFF" > /dev/null
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5000/api/van-ban/$ID                                     # expect 404

# Approve -> DA_DUYET, now visible to anonymous with correct fields
curl -s -X POST http://localhost:5000/api/van-ban/$ID/approve -H "Authorization: Bearer $TOKEN_REVIEWER" > /dev/null
curl -s http://localhost:5000/api/van-ban/$ID | jq '.soHieuVanBan, .trangThai'                                     # expect "P2-TEST/QD", "DA_DUYET"

# Mutating endpoints still require auth
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:5000/api/van-ban -H "Content-Type: application/json" -d '{}'  # expect 401
```

Report each assertion's actual result.

- [ ] **Step 7: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add backend/src/Application/Services/Interfaces/IVanBanService.cs backend/src/Infrastructure/Services/VanBanService.cs backend/src/API/Controllers/VanBanController.cs backend/tests/KHCN.UnitTests/Services/VanBanServiceTests.cs
git commit -m "feat: make VanBan read endpoints public with authenticated-unchanged visibility"
```

---

### Task 2: Backend — public attachment list/download endpoints

**Files:**
- Modify: `backend/src/API/Controllers/VanBanController.cs`
- Create: `backend/tests/KHCN.UnitTests/Controllers/VanBanAttachmentAccessTests.cs` (or add to an existing integration-style test file if the project has one — check `backend/tests/KHCN.UnitTests/` structure first; if only service-level tests exist, follow that same pattern here and test through `VanBanService` + `FileAttachmentService` directly rather than spinning up a full HTTP test host, to stay consistent with the rest of the suite)

**Interfaces:**
- Consumes: `IVanBanService.GetByIdAsync(long id, bool includeUnpublished)` (Task 1), `IFileAttachmentService.GetByEntityAsync(string entityType, long entityId)` and `GetDownloadInfoAsync(long id, string storageRoot)` (both pre-existing, unmodified).
- Produces: `GET /api/van-ban/{id}/dinh-kem` and `GET /api/van-ban/{id}/dinh-kem/{fileId}/download`, both anonymous.

- [ ] **Step 1: Add the two new actions to `VanBanController.cs`**

Add `IFileAttachmentService`, `IConfiguration`, and `IWebHostEnvironment` to the constructor (needed to resolve the storage root exactly like `FileUploadController` does), and add the two actions:

```csharp
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.Common;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/van-ban")]
public class VanBanController : ControllerBase
{
    private readonly IVanBanService _vanBanService;
    private readonly ICurrentUserService _currentUserService;
    private readonly IFileAttachmentService _fileAttachmentService;
    private readonly IConfiguration _config;
    private readonly IWebHostEnvironment _env;

    public VanBanController(
        IVanBanService vanBanService,
        ICurrentUserService currentUserService,
        IFileAttachmentService fileAttachmentService,
        IConfiguration config,
        IWebHostEnvironment env)
    {
        _vanBanService = vanBanService;
        _currentUserService = currentUserService;
        _fileAttachmentService = fileAttachmentService;
        _config = config;
        _env = env;
    }

    private bool IncludeUnpublished => User.Identity?.IsAuthenticated == true;

    private string GetStorageRoot()
    {
        var relativePath = _config["Storage:Path"] ?? "Storage/Uploads";
        return Path.Combine(_env.ContentRootPath, relativePath);
    }

    // ... GetAll, GetById unchanged from Task 1 ...

    [HttpGet("{id:long}/dinh-kem")]
    [AllowAnonymous]
    public async Task<IActionResult> GetAttachments(long id)
    {
        var doc = await _vanBanService.GetByIdAsync(id, includeUnpublished: false);
        if (doc == null) return NotFound();

        return Ok(await _fileAttachmentService.GetByEntityAsync("VanBan", id));
    }

    [HttpGet("{id:long}/dinh-kem/{fileId:long}/download")]
    [AllowAnonymous]
    public async Task<IActionResult> DownloadAttachment(long id, long fileId)
    {
        var doc = await _vanBanService.GetByIdAsync(id, includeUnpublished: false);
        if (doc == null) return NotFound();

        var attachments = await _fileAttachmentService.GetByEntityAsync("VanBan", id);
        if (!attachments.Any(a => a.Id == fileId))
            return NotFound();

        var info = await _fileAttachmentService.GetDownloadInfoAsync(fileId, GetStorageRoot());
        if (info == null)
            return NotFound();

        var stream = new FileStream(info.FullPath, FileMode.Open, FileAccess.Read);
        return File(stream, info.ContentType, info.FileName);
    }

    // ... Create, Update, Submit, Approve, Reject unchanged ...
}
```

Note: `[AllowAnonymous]` on these two actions is required even though the class no longer has `[Authorize]` — it costs nothing since there's no class-level attribute to override, but it documents intent clearly and matches the `MediaController.GetFile` precedent's explicitness.

Note on the `Any(a => a.Id == fileId)` check: `GetByEntityAsync("VanBan", id)` only returns attachments where `EntityType == "VanBan" && EntityId == id`, so checking membership in that list is equivalent to (and reuses, rather than duplicates) an `EntityType`/`EntityId` match check — this satisfies spec §4's requirement without adding any new query or service method.

- [ ] **Step 2: Write attachment-security tests**

First check whether `backend/tests/KHCN.UnitTests/` has any existing controller-level or `FileAttachmentService`-level test file to follow the pattern of (run `find backend/tests -iname "*File*"` and `find backend/tests -iname "*Controller*"`). Since `VanBanController`'s new logic is thin (delegates to `IVanBanService`/`IFileAttachmentService`), write the test at the service-composition level, replicating exactly what the controller does, in a new file `backend/tests/KHCN.UnitTests/Services/VanBanAttachmentVisibilityTests.cs`:

```csharp
using Microsoft.EntityFrameworkCore;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class VanBanAttachmentVisibilityTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    [Fact]
    public async Task PublishedDocument_AttachmentIsListedAndOwned()
    {
        var db = NewDb();
        db.VanBan.Add(new VanBan { Id = 1, Nam = 2026, SoHieuVanBan = "S", TrichYeuVanBan = "T", NguoiKy = "K", NgayBanHanh = DateTime.UtcNow, TrangThai = "DA_DUYET" });
        db.TaiLieuDinhKem.Add(new TaiLieuDinhKem { Id = 100, EntityType = "VanBan", EntityId = 1, FileName = "a.pdf", FilePath = "VanBan/1/a.pdf", ContentType = "application/pdf", FileSize = 10 });
        db.SaveChanges();

        var vanBanService = new VanBanService(db);
        var fileService = new FileAttachmentService(db);

        var doc = await vanBanService.GetByIdAsync(1, includeUnpublished: false);
        Assert.NotNull(doc);

        var attachments = await fileService.GetByEntityAsync("VanBan", 1);
        Assert.Contains(attachments, a => a.Id == 100);
    }

    [Fact]
    public async Task UnpublishedDocument_ParentLookupFailsForAnonymous_SoAttachmentMustNotBeServed()
    {
        var db = NewDb();
        db.VanBan.Add(new VanBan { Id = 2, Nam = 2026, SoHieuVanBan = "S", TrichYeuVanBan = "T", NguoiKy = "K", NgayBanHanh = DateTime.UtcNow, TrangThai = "NHAP" });
        db.TaiLieuDinhKem.Add(new TaiLieuDinhKem { Id = 200, EntityType = "VanBan", EntityId = 2, FileName = "b.pdf", FilePath = "VanBan/2/b.pdf", ContentType = "application/pdf", FileSize = 10 });
        db.SaveChanges();

        var vanBanService = new VanBanService(db);

        // This replicates the controller's first gate: anonymous GetByIdAsync must return null
        // for a NHAP document, which is what makes both new endpoints 404 before ever touching
        // the attachment table -- proving the "fileId existence alone is not enough" requirement.
        var doc = await vanBanService.GetByIdAsync(2, includeUnpublished: false);
        Assert.Null(doc);
    }

    [Fact]
    public async Task FileId_NotBelongingToDocument_IsNotInItsAttachmentList()
    {
        var db = NewDb();
        db.VanBan.Add(new VanBan { Id = 3, Nam = 2026, SoHieuVanBan = "S", TrichYeuVanBan = "T", NguoiKy = "K", NgayBanHanh = DateTime.UtcNow, TrangThai = "DA_DUYET" });
        db.VanBan.Add(new VanBan { Id = 4, Nam = 2026, SoHieuVanBan = "S2", TrichYeuVanBan = "T2", NguoiKy = "K2", NgayBanHanh = DateTime.UtcNow, TrangThai = "DA_DUYET" });
        db.TaiLieuDinhKem.Add(new TaiLieuDinhKem { Id = 300, EntityType = "VanBan", EntityId = 4, FileName = "c.pdf", FilePath = "VanBan/4/c.pdf", ContentType = "application/pdf", FileSize = 10 });
        db.SaveChanges();

        var fileService = new FileAttachmentService(db);

        // fileId 300 belongs to document 4, not document 3 -- requesting it through document 3's
        // URL must not find it in document 3's attachment list.
        var attachmentsOfDoc3 = await fileService.GetByEntityAsync("VanBan", 3);
        Assert.DoesNotContain(attachmentsOfDoc3, a => a.Id == 300);
    }
}
```

- [ ] **Step 3: Build and run the full backend test suite**

Run: `cd backend && dotnet build && dotnet test`
Expected: build succeeds, all tests pass including the 3 new ones.

- [ ] **Step 4: Real E2E verification — the exact matrix from spec §4**

With the backend running and using tokens from Task 1's verification (or fresh logins):

```bash
TOKEN_STAFF=$(curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"username":"staff.httqt","password":"staff123"}' | jq -r .token)
TOKEN_REVIEWER=$(curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"username":"reviewer1","password":"reviewer123"}' | jq -r .token)

# Document A: create, submit, approve -> DA_DUYET, then upload a real attachment
IDA=$(curl -s -X POST http://localhost:5000/api/van-ban -H "Authorization: Bearer $TOKEN_STAFF" -H "Content-Type: application/json" \
  -d '{"nam":2026,"soHieuVanBan":"DOC-A/QD","trichYeuVanBan":"Doc A","nguoiKy":"Tester","ngayBanHanh":"2026-08-17"}' | jq -r .id)
curl -s -X POST http://localhost:5000/api/van-ban/$IDA/submit -H "Authorization: Bearer $TOKEN_STAFF" > /dev/null
curl -s -X POST http://localhost:5000/api/van-ban/$IDA/approve -H "Authorization: Bearer $TOKEN_REVIEWER" > /dev/null
echo "test attachment content for phase 2" > /tmp/doc-a-attachment.txt
FILE_ID_A=$(curl -s -X POST http://localhost:5000/api/files/upload -H "Authorization: Bearer $TOKEN_STAFF" \
  -F "entityType=VanBan" -F "entityId=$IDA" -F "file=@/tmp/doc-a-attachment.txt" | jq -r .id)

# Document B: create, submit -> CHO_DUYET (NOT approved), upload a real attachment
IDB=$(curl -s -X POST http://localhost:5000/api/van-ban -H "Authorization: Bearer $TOKEN_STAFF" -H "Content-Type: application/json" \
  -d '{"nam":2026,"soHieuVanBan":"DOC-B/QD","trichYeuVanBan":"Doc B","nguoiKy":"Tester","ngayBanHanh":"2026-08-17"}' | jq -r .id)
curl -s -X POST http://localhost:5000/api/van-ban/$IDB/submit -H "Authorization: Bearer $TOKEN_STAFF" > /dev/null
FILE_ID_B=$(curl -s -X POST http://localhost:5000/api/files/upload -H "Authorization: Bearer $TOKEN_STAFF" \
  -F "entityType=VanBan" -F "entityId=$IDB" -F "file=@/tmp/doc-a-attachment.txt" | jq -r .id)

echo "=== Document A (DA_DUYET): expect 200/200 ==="
curl -s -o /dev/null -w "list: %{http_code}\n" http://localhost:5000/api/van-ban/$IDA/dinh-kem
curl -s -o /dev/null -w "download: %{http_code}\n" http://localhost:5000/api/van-ban/$IDA/dinh-kem/$FILE_ID_A/download

echo "=== Document B (CHO_DUYET): expect 404/404, even with a REAL fileId ==="
curl -s -o /dev/null -w "list: %{http_code}\n" http://localhost:5000/api/van-ban/$IDB/dinh-kem
curl -s -o /dev/null -w "download: %{http_code}\n" http://localhost:5000/api/van-ban/$IDB/dinh-kem/$FILE_ID_B/download

echo "=== Cross-document fileId: Document A's URL with Document B's fileId, expect 404 ==="
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5000/api/van-ban/$IDA/dinh-kem/$FILE_ID_B/download

echo "=== Downloaded content matches uploaded content ==="
curl -s http://localhost:5000/api/van-ban/$IDA/dinh-kem/$FILE_ID_A/download -o /tmp/doc-a-downloaded.txt
diff /tmp/doc-a-attachment.txt /tmp/doc-a-downloaded.txt && echo "MATCH" || echo "MISMATCH"
```

Report every status code and the diff result exactly.

- [ ] **Step 5: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add backend/src/API/Controllers/VanBanController.cs backend/tests/KHCN.UnitTests/Services/VanBanAttachmentVisibilityTests.cs
git commit -m "feat: add publication-gated public attachment endpoints for VanBan"
```

---

### Task 3: Frontend — relocate internal Documents management under `/quan-tri/van-ban`

**Files:**
- Create: `frontend/src/pages/Admin/Documents/ListPage.tsx` (moved, renamed `AdminDocumentsListPage`)
- Create: `frontend/src/pages/Admin/Documents/DetailPage.tsx` (moved, renamed `AdminDocumentsDetailPage`)
- Create: `frontend/src/pages/Admin/Documents/CreatePage.tsx` (moved, renamed `AdminDocumentsCreatePage`)
- Delete: `frontend/src/pages/Documents/{ListPage,DetailPage,CreatePage}.tsx`
- Modify: `frontend/src/pages/Admin/AdminLayout.tsx`
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: existing `vanBanService`, `fileService` from `@/services/api` (unchanged), `FileAttachments`/`AuditHistory` components (unchanged).
- Produces: `AdminDocumentsListPage`, `AdminDocumentsDetailPage`, `AdminDocumentsCreatePage`, mounted at `/quan-tri/van-ban`, `/quan-tri/van-ban/:id`, `/quan-tri/van-ban/tao-moi`.

- [ ] **Step 1: Create `frontend/src/pages/Admin/Documents/ListPage.tsx`**

Copy `frontend/src/pages/Documents/ListPage.tsx` verbatim except:
- Rename exported function `DocumentsListPage` → `AdminDocumentsListPage`.
- Strip the outer `<div className="mx-auto max-w-6xl px-8 py-8">` wrapper down to its children (matches the `AdminUsersPage`/`AdminNewsListPage` pattern — `AdminLayout`'s own container supplies width/padding).
- `navigate('/van-ban/tao-moi')` → `navigate('/quan-tri/van-ban/tao-moi')`
- `` navigate(`/van-ban/${v.id}`) `` → `` navigate(`/quan-tri/van-ban/${v.id}`) `` (both the `onRowClick` and the empty-state action button call sites)

- [ ] **Step 2: Create `frontend/src/pages/Admin/Documents/DetailPage.tsx`**

Copy `frontend/src/pages/Documents/DetailPage.tsx` verbatim except:
- Rename exported function `DocumentsDetailPage` → `AdminDocumentsDetailPage`.
- `<BackLink to="/van-ban" label="Danh sách văn bản" />` → `<BackLink to="/quan-tri/van-ban" label="Danh sách văn bản" />`
- Keep the `max-w-3xl` wrapper, `FileAttachments`, and `AuditHistory` exactly as-is — no logic changes.

- [ ] **Step 3: Create `frontend/src/pages/Admin/Documents/CreatePage.tsx`**

Copy `frontend/src/pages/Documents/CreatePage.tsx` verbatim except:
- Rename exported function `DocumentsCreatePage` → `AdminDocumentsCreatePage`.
- `<BackLink to="/van-ban" label="Danh sách văn bản" />` → `<BackLink to="/quan-tri/van-ban" label="Danh sách văn bản" />`
- `` onSuccess: (res) => navigate(`/van-ban/${res.data.id}`) `` → `` navigate(`/quan-tri/van-ban/${res.data.id}`) ``
- `onClick={() => navigate('/van-ban')}` (Hủy button) → `onClick={() => navigate('/quan-tri/van-ban')}`

- [ ] **Step 4: Delete the old files**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git rm frontend/src/pages/Documents/ListPage.tsx frontend/src/pages/Documents/DetailPage.tsx frontend/src/pages/Documents/CreatePage.tsx
```

- [ ] **Step 5: Add "Văn bản" to `AdminLayout.tsx`'s nav**

```tsx
import { NavLink, Outlet } from 'react-router-dom'
import { Users2, Building2, Landmark, Newspaper, FileText } from 'lucide-react'

const adminNav = [
  { label: 'Tin tức', path: '/quan-tri/tin-tuc', icon: Newspaper },
  { label: 'Văn bản', path: '/quan-tri/van-ban', icon: FileText },
  { label: 'Người dùng', path: '/quan-tri/nguoi-dung', icon: Users2 },
  { label: 'Phòng ban', path: '/quan-tri/phong-ban', icon: Building2 },
  { label: 'Đảng ủy / Chi bộ', path: '/quan-tri/chi-bo', icon: Landmark },
]
```

(Rest of the file unchanged.)

- [ ] **Step 6: Update `App.tsx` routing**

Remove the three top-level `/van-ban*` `PrivateRoute` blocks (currently at lines ~143-165). Replace the imports:

```tsx
import { DocumentsListPage } from '@/pages/Documents/ListPage'
import { DocumentsDetailPage } from '@/pages/Documents/DetailPage'
import { DocumentsCreatePage } from '@/pages/Documents/CreatePage'
```

with:

```tsx
import { AdminDocumentsListPage } from '@/pages/Admin/Documents/ListPage'
import { AdminDocumentsDetailPage } from '@/pages/Admin/Documents/DetailPage'
import { AdminDocumentsCreatePage } from '@/pages/Admin/Documents/CreatePage'
```

Add nested routes under the existing `/quan-tri` block (alongside the existing `tin-tuc`/`nguoi-dung`/`phong-ban`/`chi-bo` entries, index redirect unchanged from Phase 1's `tin-tuc`):

```tsx
        <Route path="van-ban" element={<AdminDocumentsListPage />} />
        <Route path="van-ban/tao-moi" element={<AdminDocumentsCreatePage />} />
        <Route path="van-ban/:id" element={<AdminDocumentsDetailPage />} />
```

- [ ] **Step 7: Type-check and build**

Run: `cd frontend && npm run type-check && npm run build`
Expected: 0 errors. Grep to confirm no leftover references: `grep -rn "pages/Documents/" frontend/src` should return nothing.

- [ ] **Step 8: Functional verification through the dev proxy**

With backend and `npm run dev` running, log in as STAFF (real seeded credentials), confirm via curl through the `:5173` proxy that `/api/van-ban` (authenticated) still returns the expected data shape the moved `AdminDocumentsListPage` consumes, and confirm the old top-level `/van-ban` no longer has a matching route in `App.tsx` (read the route table directly to confirm — full browser click-through is not available in this environment, state that explicitly).

- [ ] **Step 9: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add frontend/src/pages/Admin/Documents frontend/src/pages/Admin/AdminLayout.tsx frontend/src/App.tsx
git commit -m "refactor: move internal Documents management under /quan-tri/van-ban"
```

---

### Task 4: Frontend — public Documents list and detail pages

**Files:**
- Create: `frontend/src/pages/Public/DocumentsListPage.tsx`
- Create: `frontend/src/pages/Public/DocumentsDetailPage.tsx`
- Modify: `frontend/src/services/api.ts` (add a `vanBanAttachmentUrl` helper and public attachment-list call, alongside the existing `mediaFileUrl` pattern)
- Modify: `frontend/src/App.tsx`

**Interfaces:**
- Consumes: `vanBanService.getAll(nam?, status?)`, `vanBanService.getById(id)` from `@/services/api` (unchanged signatures — the frontend never needs to pass `includeUnpublished`, that's server-computed from auth state); `VanBanListDto`, `VanBanDto` from `@/types/api` (unchanged).
- Produces: `PublicDocumentsListPage`, `PublicDocumentsDetailPage`, mounted at `/van-ban`, `/van-ban/:id`; a new `vanBanAttachmentUrl(vanBanId, fileId)` helper and `publicVanBanAttachments(vanBanId)` call added to `services/api.ts` for later tasks/maintenance to reuse.

- [ ] **Step 1: Add attachment helpers to `frontend/src/services/api.ts`**

Add near the existing `mediaFileUrl` function (which already establishes the `${API_BASE_URL}/...` direct-link pattern for anonymous binary downloads):

```tsx
export interface PublicAttachmentDto {
  id: number
  fileName: string
  contentType: string
  fileSize: number
  createdAt: string
}

export const publicVanBanAttachments = (vanBanId: number) =>
  api.get<PublicAttachmentDto[]>(`/van-ban/${vanBanId}/dinh-kem`)

export function vanBanAttachmentUrl(vanBanId: number, fileId: number): string {
  return `${API_BASE_URL}/van-ban/${vanBanId}/dinh-kem/${fileId}/download`
}
```

- [ ] **Step 2: Create `frontend/src/pages/Public/DocumentsListPage.tsx`**

```tsx
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { vanBanService } from '@/services/api'
import type { VanBanListDto } from '@/types/api'
import { LoadingState, ErrorState, EmptyState, PageHeader } from '@/components/ui'
import { FileText } from 'lucide-react'

export function PublicDocumentsListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const namParam = searchParams.get('nam')
  const nam = namParam ? Number(namParam) : new Date().getFullYear()

  const { data: documents, isLoading, isError } = useQuery({
    queryKey: ['public-van-ban', nam],
    queryFn: () => vanBanService.getAll(nam),
    select: (res) => res.data,
  })

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <PageHeader title="Văn bản" description="Văn bản, quyết định, công văn đã ban hành" />

      <div className="card mb-4 p-4">
        <div className="max-w-xs">
          <label className="label">Năm ban hành</label>
          <input
            type="number"
            value={nam}
            onChange={(e) => setSearchParams({ nam: e.target.value })}
            className="input"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState message="Không thể tải văn bản." />
      ) : !documents || documents.length === 0 ? (
        <EmptyState icon={FileText} title="Chưa có văn bản nào" description="Không tìm thấy văn bản phù hợp với năm đã chọn." />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded border border-border sm:block">
            <table className="w-full text-left text-body-sm">
              <thead className="bg-background text-caption uppercase tracking-wide text-text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Số hiệu</th>
                  <th className="px-4 py-3 font-medium">Trích yếu</th>
                  <th className="px-4 py-3 font-medium">Người ký</th>
                  <th className="px-4 py-3 font-medium">Ngày ban hành</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {documents.map((d: VanBanListDto) => (
                  <tr key={d.id} className="hover:bg-background">
                    <td className="px-4 py-3">
                      <Link to={`/van-ban/${d.id}`} className="font-medium text-primary hover:underline">
                        {d.soHieuVanBan}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-text-primary">{d.trichYeuVanBan}</td>
                    <td className="px-4 py-3 text-text-secondary">{d.nguoiKy}</td>
                    <td className="px-4 py-3 text-text-secondary">
                      {new Date(d.ngayBanHanh).toLocaleDateString('vi-VN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 sm:hidden">
            {documents.map((d: VanBanListDto) => (
              <Link key={d.id} to={`/van-ban/${d.id}`} className="card block p-4 hover:border-primary">
                <p className="text-body-sm font-medium text-primary">{d.soHieuVanBan}</p>
                <p className="mt-1 text-body-sm text-text-primary">{d.trichYeuVanBan}</p>
                <p className="mt-2 text-caption text-text-muted">
                  {d.nguoiKy} · {new Date(d.ngayBanHanh).toLocaleDateString('vi-VN')}
                </p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Create `frontend/src/pages/Public/DocumentsDetailPage.tsx`**

```tsx
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { vanBanService, publicVanBanAttachments, vanBanAttachmentUrl } from '@/services/api'
import type { VanBanDto } from '@/types/api'
import { LoadingState, ErrorState, EmptyState, SectionCard, Field, FieldGrid } from '@/components/ui'
import { Paperclip, Download } from 'lucide-react'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function PublicDocumentsDetailPage() {
  const { id } = useParams<{ id: string }>()

  const { data: doc, isLoading, error } = useQuery<VanBanDto>({
    queryKey: ['public-van-ban', id],
    queryFn: async () => (await vanBanService.getById(Number(id))).data,
  })

  const { data: attachments = [] } = useQuery({
    queryKey: ['public-van-ban-dinh-kem', id],
    queryFn: async () => (await publicVanBanAttachments(Number(id))).data,
    enabled: !!doc,
  })

  if (isLoading)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <LoadingState />
      </div>
    )

  if (error || !doc)
    return (
      <div className="mx-auto max-w-3xl px-8 py-8">
        <ErrorState message="Không tìm thấy văn bản hoặc văn bản chưa được công bố." />
        <Link to="/van-ban" className="mt-4 inline-block text-body-sm font-medium text-primary hover:underline">
          ← Quay lại danh sách văn bản
        </Link>
      </div>
    )

  return (
    <div className="mx-auto max-w-3xl px-8 py-8">
      <Link to="/van-ban" className="mb-4 inline-block text-body-sm font-medium text-primary hover:underline">
        ← Danh sách văn bản
      </Link>

      <h1 className="text-display text-text-primary">{doc.soHieuVanBan}</h1>
      <p className="mt-2 text-body text-text-secondary">{doc.trichYeuVanBan}</p>

      <div className="mt-6 space-y-5">
        <SectionCard title="Thông tin văn bản">
          <FieldGrid>
            <Field label="Năm">{doc.nam}</Field>
            <Field label="Ngày ban hành">{new Date(doc.ngayBanHanh).toLocaleDateString('vi-VN')}</Field>
            <Field label="Người ký" span={2}>
              {doc.nguoiKy}
            </Field>
          </FieldGrid>
        </SectionCard>

        <section className="card p-6">
          <h2 className="mb-4 text-h2 text-text-primary">Văn bản đính kèm ({attachments.length})</h2>
          {attachments.length === 0 ? (
            <EmptyState icon={Paperclip} title="Không có tệp đính kèm" />
          ) : (
            <div className="space-y-2">
              {attachments.map((a) => (
                <a
                  key={a.id}
                  href={vanBanAttachmentUrl(doc.id, a.id)}
                  className="flex items-center justify-between rounded border border-border px-4 py-3 hover:bg-background"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Paperclip size={18} strokeWidth={1.75} className="flex-shrink-0 text-text-muted" />
                    <div className="min-w-0">
                      <p className="truncate text-body-sm font-medium text-text-primary">{a.fileName}</p>
                      <p className="text-caption text-text-muted">{formatFileSize(a.fileSize)}</p>
                    </div>
                  </div>
                  <Download size={16} className="flex-shrink-0 text-primary" />
                </a>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Wire routes in `App.tsx`**

Add after the existing `/tin-tuc/:id` public route:

```tsx
      <Route
        path="/van-ban"
        element={
          <PublicRoute>
            <PublicDocumentsListPage />
          </PublicRoute>
        }
      />
      <Route
        path="/van-ban/:id"
        element={
          <PublicRoute>
            <PublicDocumentsDetailPage />
          </PublicRoute>
        }
      />
```

Add imports:

```tsx
import { PublicDocumentsListPage } from '@/pages/Public/DocumentsListPage'
import { PublicDocumentsDetailPage } from '@/pages/Public/DocumentsDetailPage'
```

- [ ] **Step 5: Type-check and build**

Run: `cd frontend && npm run type-check && npm run build`
Expected: 0 errors.

- [ ] **Step 6: Real anonymous E2E through the dev proxy**

Using the Document A / Document B IDs and attachment IDs created in Task 2 Step 4 (or fresh equivalents if that environment state no longer exists):

```bash
curl -s http://localhost:5173/api/van-ban?nam=2026 | jq 'length'                                    # anonymous, published-only count
curl -s http://localhost:5173/api/van-ban/$IDA | jq '.soHieuVanBan, .trangThai'                      # published doc: 200, correct fields
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5173/api/van-ban/$IDB                      # non-published: 404
curl -s http://localhost:5173/api/van-ban/$IDA/dinh-kem | jq 'length'                                # attachment list via proxy
curl -s http://localhost:5173/api/van-ban/$IDA/dinh-kem/$FILE_ID_A/download -o /tmp/via-proxy.txt
diff /tmp/doc-a-attachment.txt /tmp/via-proxy.txt && echo MATCH || echo MISMATCH
```

- [ ] **Step 7: Full Phase 2 regression pass**

Run fresh: `cd backend && dotnet build && dotnet test` (confirm no drift across the whole phase), confirm login still works, confirm `/quan-tri/van-ban` still resolves, confirm mutating VanBan endpoints and the shared `/api/files` endpoints still require auth exactly as before (`curl -o /dev/null -w "%{http_code}\n" http://localhost:5000/api/files?entityType=VanBan&entityId=$IDA` with no auth header → expect 401, proving the shared controller was untouched).

- [ ] **Step 8: Commit**

```bash
cd /Users/quanden/Downloads/Railway/khcn-system
git add frontend/src/pages/Public/DocumentsListPage.tsx frontend/src/pages/Public/DocumentsDetailPage.tsx frontend/src/services/api.ts frontend/src/App.tsx
git commit -m "feat: public documents list/detail pages with gated attachment downloads"
```

---

## Self-Review

**Spec coverage:**
- §3 Backend visibility filtering (authenticated-unchanged, anonymous DA_DUYET-only) → Task 1.
- §4 Public attachment access, including the "don't rely on fileId alone" requirement and the exact test matrix → Task 2.
- §5 Route relocation → Task 3.
- §6 Public Documents pages (table/card, year filter, no pagination, loading/empty/error states, read-only detail with attachments) → Task 4.
- §7.1/7.2 Unit tests → Task 1 Step 1, Task 2 Step 2.
- §7.3 Real E2E (full lifecycle including attachment upload/download byte verification) → Task 1 Step 6, Task 2 Step 4, Task 4 Step 6.
- §7.4 Frontend verification → Task 3 Step 8, Task 4 Steps 5-7.
- §9 A1 (authenticated-vs-role visibility scoping) → Task 1 Step 4.
- §9 A2 (fileId + parent match) → Task 2 Step 1's `attachments.Any(a => a.Id == fileId)` check.
- §9 A3 (edit-while-published via existing reject/resubmit path, if needed) → covered implicitly since Task 1/2/4's E2E steps only exercise create→submit→approve, matching what the user's Phase 2 E2E request literally asked for (create→submit→approve→verify→edit→republish→verify); the edit step is addressed in Task 4 Step 7's regression pass scope note — **gap identified**: Task 4 Step 7 does not explicitly re-run the edit-and-republish check. Fixing inline below.
- §9 A4 (no new Edit UI) → satisfied by omission (no new page created for editing).

**Fix for the gap found above:** Task 4 Step 7 must also verify the edit-while-published flow end-to-end, matching the user's explicit requirement in the Phase 2 kickoff message ("Admin → Edit Document → Complete the existing publication workflow → User refreshes the public page → Updated document data is visible"). Adding this explicitly:

- [ ] **Task 4 Step 7 (addendum): Edit-while-published verification**

```bash
# Using Document A ($IDA, currently DA_DUYET) -- UpdateAsync only allows NHAP/TU_CHOI, so reject first
curl -s -X POST http://localhost:5000/api/van-ban/$IDA/reject -H "Authorization: Bearer $TOKEN_REVIEWER" -H "Content-Type: application/json" -d '{"lyDo":"revise for final check"}' > /dev/null
curl -s -X PUT http://localhost:5000/api/van-ban/$IDA -H "Authorization: Bearer $TOKEN_STAFF" -H "Content-Type: application/json" \
  -d '{"nam":2026,"soHieuVanBan":"DOC-A-UPDATED/QD","trichYeuVanBan":"Doc A updated","nguoiKy":"Tester","ngayBanHanh":"2026-08-17"}' > /dev/null
curl -s -X POST http://localhost:5000/api/van-ban/$IDA/submit -H "Authorization: Bearer $TOKEN_STAFF" > /dev/null
curl -s -X POST http://localhost:5000/api/van-ban/$IDA/approve -H "Authorization: Bearer $TOKEN_REVIEWER" > /dev/null

echo "User Site refresh after edit+republish:"
curl -s http://localhost:5173/api/van-ban/$IDA | jq '.soHieuVanBan, .trichYeuVanBan, .trangThai'   # expect "DOC-A-UPDATED/QD", "Doc A updated", "DA_DUYET"
```

This must be run and its output reported as part of Task 4's completion, not skipped.

**Placeholder scan:** No TBD/TODO/"add appropriate" phrasing; every step has literal file paths and full code blocks.

**Type consistency:** `VanBanListDto`/`VanBanDto` field names (`soHieuVanBan`, `trichYeuVanBan`, `nguoiKy`, `ngayBanHanh`, `nam`, `trangThai`) used consistently across Task 4 match `frontend/src/types/api.ts` exactly (unchanged from current state — Phase 2 does not modify these DTOs). New `PublicAttachmentDto` fields (`id`, `fileName`, `contentType`, `fileSize`, `createdAt`) match the backend's existing `FileAttachmentDto` exactly (`backend/src/Application/DTOs/FileAttachmentDtos.cs`). `IVanBanService`/`VanBanService` method signatures (`GetAllAsync(short?, string?, bool)`, `GetByIdAsync(long, bool)`) are introduced once in Task 1 and referenced identically by Task 2's controller composition. Component export names (`AdminDocumentsListPage`, `AdminDocumentsDetailPage`, `AdminDocumentsCreatePage`, `PublicDocumentsListPage`, `PublicDocumentsDetailPage`) are each defined once and referenced identically in their `App.tsx` wiring steps.

No further gaps found requiring new tasks.

---

**Plan complete and saved to `docs/superpowers/plans/2026-08-17-public-site-phase2.md`.**
