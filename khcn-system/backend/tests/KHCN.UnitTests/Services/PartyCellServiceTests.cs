using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class PartyCellServiceTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    [Fact]
    public async Task AddMemberAsync_DuplicateUser_IsRejected()
    {
        var db = NewDb();
        db.DangUy.Add(new DangUy { Id = 1, Ten = "Đảng ủy TCT" });
        db.ChiBo.Add(new ChiBo { Id = 1, Ten = "Chi bộ A", DangUyId = 1 });
        db.Users.Add(new User { Id = 1, Username = "u", Email = "u@test.local", PasswordHash = "x", HoTen = "U" });
        db.ChiBoThanhVien.Add(new ChiBoThanhVien { ChiBoId = 1, UserId = 1, VaiTro = "DANG_VIEN" });
        db.SaveChanges();
        var service = new PartyCellService(db);

        var (success, error) = await service.AddMemberAsync(1, new ChiBoAddMemberRequest { UserId = 1, VaiTro = "DANG_VIEN" });

        Assert.False(success);
        Assert.NotNull(error);
    }

    [Fact]
    public async Task AddMemberAsync_NewUser_Succeeds()
    {
        var db = NewDb();
        db.DangUy.Add(new DangUy { Id = 1, Ten = "Đảng ủy TCT" });
        db.ChiBo.Add(new ChiBo { Id = 1, Ten = "Chi bộ A", DangUyId = 1 });
        db.Users.Add(new User { Id = 1, Username = "u", Email = "u@test.local", PasswordHash = "x", HoTen = "U" });
        db.SaveChanges();
        var service = new PartyCellService(db);

        var (success, error) = await service.AddMemberAsync(1, new ChiBoAddMemberRequest { UserId = 1, VaiTro = "BI_THU" });

        Assert.True(success);
        Assert.Null(error);

        var chiBo = await service.GetChiBoByIdAsync(1);
        Assert.Single(chiBo!.ThanhVien);
        Assert.Equal("BI_THU", chiBo.ThanhVien[0].VaiTro);
    }

    [Fact]
    public async Task GetDangUyAsync_ReturnsChiBoCount()
    {
        var db = NewDb();
        db.DangUy.Add(new DangUy { Id = 1, Ten = "Đảng ủy TCT" });
        db.ChiBo.AddRange(
            new ChiBo { Id = 1, Ten = "Chi bộ A", DangUyId = 1 },
            new ChiBo { Id = 2, Ten = "Chi bộ B", DangUyId = 1 }
        );
        db.SaveChanges();
        var service = new PartyCellService(db);

        var list = await service.GetDangUyAsync();

        Assert.Equal(2, list[0].SoChiBo);
    }
}
