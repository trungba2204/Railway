using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class PhongBanServiceTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    [Fact]
    public async Task DeleteAsync_WithChildDepartment_Fails()
    {
        var db = NewDb();
        db.PhongBan.AddRange(
            new PhongBan { Id = 1, MaPhongBan = "P1", TenPhongBan = "Parent" },
            new PhongBan { Id = 2, MaPhongBan = "C1", TenPhongBan = "Child", ParentPhongBanId = 1 }
        );
        db.SaveChanges();
        var service = new PhongBanService(db);

        var (success, error) = await service.DeleteAsync(1);

        Assert.False(success);
        Assert.NotNull(error);
    }

    [Fact]
    public async Task DeleteAsync_WithAssignedUsers_Fails()
    {
        var db = NewDb();
        db.PhongBan.Add(new PhongBan { Id = 1, MaPhongBan = "P1", TenPhongBan = "Parent" });
        db.Users.Add(new User { Id = 1, Username = "u", Email = "u@test.local", PasswordHash = "x", HoTen = "U", PhongBanId = 1 });
        db.SaveChanges();
        var service = new PhongBanService(db);

        var (success, error) = await service.DeleteAsync(1);

        Assert.False(success);
        Assert.NotNull(error);
    }

    [Fact]
    public async Task DeleteAsync_WithNoChildrenOrUsers_Succeeds()
    {
        var db = NewDb();
        db.PhongBan.Add(new PhongBan { Id = 1, MaPhongBan = "P1", TenPhongBan = "Empty" });
        db.SaveChanges();
        var service = new PhongBanService(db);

        var (success, error) = await service.DeleteAsync(1);

        Assert.True(success);
        Assert.Null(error);
    }

    [Fact]
    public async Task CreateAsync_SupportsParentDepartment()
    {
        var db = NewDb();
        db.PhongBan.Add(new PhongBan { Id = 1, MaPhongBan = "P1", TenPhongBan = "Parent" });
        db.SaveChanges();
        var service = new PhongBanService(db);

        var dto = await service.CreateAsync(new PhongBanCreateRequest { MaPhongBan = "C1", TenPhongBan = "Child", ParentPhongBanId = 1 });

        Assert.Equal(1, dto.ParentPhongBanId);
    }
}
