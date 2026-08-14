using Microsoft.EntityFrameworkCore;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class SearchServiceTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    [Fact]
    public async Task SearchAsync_MatchesAcrossModules()
    {
        var db = NewDb();
        db.Users.Add(new User { Id = 1, Username = "u", Email = "u@test.local", PasswordHash = "x", HoTen = "U" });
        db.DanhMucBaiViet.Add(new DanhMucBaiViet { Id = 1, Ten = "Thông báo", Slug = "thong-bao" });
        db.BaiViet.Add(new BaiViet { Id = 1, TieuDe = "Nghiệm thu quý 3", TomTat = "s", NoiDung = "n", DanhMucId = 1, TacGiaId = 1, TrangThai = "DA_DANG" });
        db.VanBan.Add(new VanBan { Id = 1, Nam = 2026, SoHieuVanBan = "001", TrichYeuVanBan = "Kế hoạch nghiệm thu", NguoiKy = "A", NgayBanHanh = DateTime.UtcNow, TrangThai = "DA_DUYET" });
        db.NhiemVuKhcn.Add(new NhiemVuKhcn { Id = 1, TenNhiemVu = "Nghiên cứu nghiệm thu vật liệu", NamKeHoach = 2026, TrangThai = "DE_XUAT" });
        db.CauHoiChinhSach.Add(new CauHoiChinhSach { Id = 1, TieuDe = "Quy trình nghiệm thu là gì?", NoiDung = "n", NguoiHoiId = 1, TrangThai = "MO" });
        db.SaveChanges();
        var service = new SearchService(db);

        var result = await service.SearchAsync("nghiệm thu", canSeeUnpublishedNews: true);

        Assert.Equal(1, result.News.TotalCount);
        Assert.Equal(1, result.Documents.TotalCount);
        Assert.Equal(1, result.Tasks.TotalCount);
        Assert.Equal(1, result.PolicyQuestions.TotalCount);
    }

    [Fact]
    public async Task SearchAsync_HidesUnpublishedNewsFromPublicSearch()
    {
        var db = NewDb();
        db.Users.Add(new User { Id = 1, Username = "u", Email = "u@test.local", PasswordHash = "x", HoTen = "U" });
        db.DanhMucBaiViet.Add(new DanhMucBaiViet { Id = 1, Ten = "Thông báo", Slug = "thong-bao" });
        db.BaiViet.Add(new BaiViet { Id = 1, TieuDe = "Bản nháp bí mật", TomTat = "s", NoiDung = "n", DanhMucId = 1, TacGiaId = 1, TrangThai = "NHAP" });
        db.SaveChanges();
        var service = new SearchService(db);

        var result = await service.SearchAsync("bí mật", canSeeUnpublishedNews: false);

        Assert.Equal(0, result.News.TotalCount);
    }
}
