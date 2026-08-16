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
