using Microsoft.EntityFrameworkCore;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class BaiVietServiceTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    [Fact]
    public async Task Submit_Then_Approve_MovesThroughStates()
    {
        var db = NewDb();
        db.Users.Add(new User { Id = 1, Username = "staff", Email = "staff@test.local", PasswordHash = "x", HoTen = "Staff" });
        db.DanhMucBaiViet.Add(new DanhMucBaiViet { Id = 1, Ten = "Thông báo", Slug = "thong-bao" });
        db.BaiViet.Add(new BaiViet { Id = 1, TieuDe = "T", TomTat = "S", NoiDung = "C", DanhMucId = 1, TacGiaId = 1, TrangThai = "NHAP" });
        db.SaveChanges();
        var service = new BaiVietService(db);

        var (submitOk, _, submitStatus) = await service.SubmitAsync(1, currentUserId: 1);
        Assert.True(submitOk);
        Assert.Equal("CHO_DUYET", submitStatus);

        var (approveOk, _, approveStatus) = await service.ApproveAsync(1);
        Assert.True(approveOk);
        Assert.Equal("DA_DANG", approveStatus);

        var after = await service.GetByIdAsync(1, includeUnpublished: true, currentUserId: 1);
        Assert.NotNull(after!.NgayDang);
    }

    [Fact]
    public async Task Approve_WhenNotSubmitted_Fails()
    {
        var db = NewDb();
        db.DanhMucBaiViet.Add(new DanhMucBaiViet { Id = 1, Ten = "Thông báo", Slug = "thong-bao" });
        db.BaiViet.Add(new BaiViet { Id = 1, TieuDe = "T", TomTat = "S", NoiDung = "C", DanhMucId = 1, TacGiaId = 1, TrangThai = "NHAP" });
        db.SaveChanges();
        var service = new BaiVietService(db);

        var (success, error, status) = await service.ApproveAsync(1);

        Assert.False(success);
        Assert.NotNull(error);
        Assert.Null(status);
    }

    [Fact]
    public async Task GetAllAsync_HidesUnpublishedFromPublicView()
    {
        var db = NewDb();
        db.DanhMucBaiViet.Add(new DanhMucBaiViet { Id = 1, Ten = "Thông báo", Slug = "thong-bao" });
        db.BaiViet.AddRange(
            new BaiViet { Id = 1, TieuDe = "Published", TomTat = "S", NoiDung = "C", DanhMucId = 1, TacGiaId = 1, TrangThai = "DA_DANG" },
            new BaiViet { Id = 2, TieuDe = "Draft", TomTat = "S", NoiDung = "C", DanhMucId = 1, TacGiaId = 1, TrangThai = "NHAP" }
        );
        db.SaveChanges();
        var service = new BaiVietService(db);

        var publicView = await service.GetAllAsync(danhMucId: null, status: null, includeUnpublished: false, currentUserId: null);

        Assert.Single(publicView);
        Assert.Equal("Published", publicView[0].TieuDe);
    }

    [Fact]
    public async Task GetByIdAsync_HidesUnpublishedFromPublicView()
    {
        var db = NewDb();
        db.Users.Add(new User { Id = 1, Username = "staff", Email = "staff@test.local", PasswordHash = "x", HoTen = "Staff" });
        db.DanhMucBaiViet.Add(new DanhMucBaiViet { Id = 1, Ten = "Thông báo", Slug = "thong-bao" });
        db.BaiViet.Add(new BaiViet { Id = 1, TieuDe = "Draft", TomTat = "S", NoiDung = "C", DanhMucId = 1, TacGiaId = 1, TrangThai = "NHAP" });
        db.SaveChanges();
        var service = new BaiVietService(db);

        var publicView = await service.GetByIdAsync(1, includeUnpublished: false, currentUserId: null);

        Assert.Null(publicView);
    }

    [Fact]
    public async Task GetByIdAsync_ShowsPublishedToPublicView()
    {
        var db = NewDb();
        db.Users.Add(new User { Id = 1, Username = "staff", Email = "staff@test.local", PasswordHash = "x", HoTen = "Staff" });
        db.DanhMucBaiViet.Add(new DanhMucBaiViet { Id = 1, Ten = "Thông báo", Slug = "thong-bao" });
        db.BaiViet.Add(new BaiViet { Id = 1, TieuDe = "Published", TomTat = "S", NoiDung = "C", DanhMucId = 1, TacGiaId = 1, TrangThai = "DA_DANG" });
        db.SaveChanges();
        var service = new BaiVietService(db);

        var publicView = await service.GetByIdAsync(1, includeUnpublished: false, currentUserId: null);

        Assert.NotNull(publicView);
        Assert.Equal("Published", publicView!.TieuDe);
    }
}
