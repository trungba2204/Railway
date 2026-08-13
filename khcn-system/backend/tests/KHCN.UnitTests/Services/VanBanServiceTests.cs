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

    private static VanBan SeedDocument(KhcnDbContext db, string status = "NHAP")
    {
        var v = new VanBan
        {
            Id = 1,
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

        var doc = await service.GetByIdAsync(1);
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
}
