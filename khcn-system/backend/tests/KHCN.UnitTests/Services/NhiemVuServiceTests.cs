using Microsoft.EntityFrameworkCore;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class NhiemVuServiceTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    private static NhiemVuKhcn SeedTask(KhcnDbContext db, long id = 1, string status = "DE_XUAT", decimal? kinhPhi = null)
    {
        // LinhVucId is a required FK; EF translates the LinhVuc navigation access
        // in the projection into an inner join, so a matching LinhVucNghienCuu row
        // must exist or the whole record silently disappears from the query result.
        if (!db.Set<LinhVucNghienCuu>().Any(l => l.Id == 1))
        {
            db.Set<LinhVucNghienCuu>().Add(new LinhVucNghienCuu { Id = 1, Ma = "LV1", Ten = "Test field" });
            db.SaveChanges();
        }

        var nv = new NhiemVuKhcn
        {
            Id = id,
            MaNhiemVu = $"NV-{id}",
            TenNhiemVu = "Test task",
            LoaiNhiemVuId = 1,
            LinhVucId = 1,
            NamKeHoach = 2026,
            TrangThai = status,
            TongKinhPhi = kinhPhi,
        };
        db.NhiemVuKhcn.Add(nv);
        db.SaveChanges();
        return nv;
    }

    [Fact]
    public async Task GetAllAsync_AnonymousExcludesDeXuat()
    {
        var db = NewDb();
        SeedTask(db, id: 1, status: "DE_XUAT");
        SeedTask(db, id: 2, status: "DANG_THUC_HIEN");
        SeedTask(db, id: 3, status: "HOAN_THANH");
        var service = new NhiemVuService(db);

        var result = await service.GetAllAsync(year: null, status: null, includeUnpublished: false);

        Assert.Equal(2, result.Count);
        Assert.DoesNotContain(result, r => r.TrangThai == "DE_XUAT");
    }

    [Fact]
    public async Task GetAllAsync_AuthenticatedSeesDeXuat()
    {
        var db = NewDb();
        SeedTask(db, id: 1, status: "DE_XUAT");
        SeedTask(db, id: 2, status: "DANG_THUC_HIEN");
        var service = new NhiemVuService(db);

        var result = await service.GetAllAsync(year: null, status: null, includeUnpublished: true);

        Assert.Equal(2, result.Count);
        Assert.Contains(result, r => r.TrangThai == "DE_XUAT");
    }

    [Fact]
    public async Task GetByIdAsync_AnonymousHidesDeXuat()
    {
        var db = NewDb();
        SeedTask(db, id: 1, status: "DE_XUAT");
        var service = new NhiemVuService(db);

        var result = await service.GetByIdAsync(1, includeUnpublished: false);

        Assert.Null(result);
    }

    [Fact]
    public async Task GetByIdAsync_AuthenticatedSeesDeXuat()
    {
        var db = NewDb();
        SeedTask(db, id: 1, status: "DE_XUAT");
        var service = new NhiemVuService(db);

        var result = await service.GetByIdAsync(1, includeUnpublished: true);

        Assert.NotNull(result);
        Assert.Equal("DE_XUAT", result!.TrangThai);
    }

    [Fact]
    public async Task GetByIdAsync_AnonymousRedactsTongKinhPhi()
    {
        var db = NewDb();
        SeedTask(db, id: 1, status: "DANG_THUC_HIEN", kinhPhi: 500_000_000m);
        var service = new NhiemVuService(db);

        var result = await service.GetByIdAsync(1, includeUnpublished: false);

        Assert.NotNull(result);
        Assert.Null(result!.TongKinhPhi);
    }

    [Fact]
    public async Task GetByIdAsync_AuthenticatedSeesRealTongKinhPhi()
    {
        var db = NewDb();
        SeedTask(db, id: 1, status: "DANG_THUC_HIEN", kinhPhi: 500_000_000m);
        var service = new NhiemVuService(db);

        var result = await service.GetByIdAsync(1, includeUnpublished: true);

        Assert.NotNull(result);
        Assert.Equal(500_000_000m, result!.TongKinhPhi);
    }
}
