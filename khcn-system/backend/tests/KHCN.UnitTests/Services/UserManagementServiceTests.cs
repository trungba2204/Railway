using Microsoft.EntityFrameworkCore;
using KHCN.Application.Common;
using KHCN.Application.DTOs;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class UserManagementServiceTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    private static void SeedRoles(KhcnDbContext db)
    {
        db.Roles.AddRange(
            new Role { Id = 1, Code = "ADMIN", Name = "Quản trị" },
            new Role { Id = 2, Code = "STAFF", Name = "Chuyên viên" }
        );
        db.SaveChanges();
    }

    [Fact]
    public async Task CreateAsync_HashesPasswordAndAssignsRoles()
    {
        var db = NewDb();
        SeedRoles(db);
        var service = new UserManagementService(db);

        var (success, error, dto) = await service.CreateAsync(new UserCreateRequest
        {
            Username = "newstaff",
            Email = "newstaff@test.local",
            HoTen = "Nhân viên mới",
            InitialPassword = "Passw0rd!",
            RoleIds = new List<long> { 2 },
        });

        Assert.True(success);
        Assert.Null(error);
        Assert.NotNull(dto);
        Assert.Contains("STAFF", dto!.Roles);

        var stored = await db.Users.FirstAsync(u => u.Username == "newstaff");
        Assert.NotEqual("Passw0rd!", stored.PasswordHash);
        Assert.True(PasswordHasher.Verify("Passw0rd!", stored.PasswordHash));
    }

    [Fact]
    public async Task CreateAsync_DuplicateUsername_Fails()
    {
        var db = NewDb();
        SeedRoles(db);
        db.Users.Add(new User { Id = 1, Username = "existing", Email = "e@test.local", PasswordHash = "x", HoTen = "Existing" });
        db.SaveChanges();
        var service = new UserManagementService(db);

        var (success, error, dto) = await service.CreateAsync(new UserCreateRequest
        {
            Username = "existing",
            Email = "other@test.local",
            HoTen = "Other",
            InitialPassword = "Passw0rd!",
        });

        Assert.False(success);
        Assert.NotNull(error);
        Assert.Null(dto);
    }

    [Fact]
    public async Task SetActiveAsync_LockingBlocksLogin()
    {
        var db = NewDb();
        db.Users.Add(new User { Id = 1, Username = "u", Email = "u@test.local", PasswordHash = PasswordHasher.Hash("pw"), HoTen = "U", IsActive = true });
        db.SaveChanges();
        var service = new UserManagementService(db);

        var locked = await service.SetActiveAsync(1, isActive: false);

        Assert.True(locked);
        var user = await db.Users.FindAsync(1L);
        Assert.False(user!.IsActive);
    }

    [Fact]
    public async Task UpdateRolesAsync_ReplacesExistingRoles()
    {
        var db = NewDb();
        SeedRoles(db);
        db.Users.Add(new User { Id = 1, Username = "u", Email = "u@test.local", PasswordHash = "x", HoTen = "U" });
        db.UserRoles.Add(new UserRole { UserId = 1, RoleId = 1 });
        db.SaveChanges();
        var service = new UserManagementService(db);

        var updated = await service.UpdateRolesAsync(1, new List<long> { 2 });

        Assert.True(updated);
        var roleIds = db.UserRoles.Where(ur => ur.UserId == 1).Select(ur => ur.RoleId).ToList();
        Assert.Single(roleIds);
        Assert.Equal(2, roleIds[0]);
    }
}
