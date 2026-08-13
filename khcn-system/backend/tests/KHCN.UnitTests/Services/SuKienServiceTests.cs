using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class SuKienServiceTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    [Fact]
    public async Task CreateAsync_RejectsEndBeforeStart()
    {
        var db = NewDb();
        var service = new SuKienService(db);

        var (success, error, dto) = await service.CreateAsync(new SuKienCreateRequest
        {
            TieuDe = "Bad event",
            ThoiGianBatDau = new DateTime(2026, 9, 1, 10, 0, 0),
            ThoiGianKetThuc = new DateTime(2026, 9, 1, 9, 0, 0),
        }, nguoiTaoId: 1);

        Assert.False(success);
        Assert.NotNull(error);
        Assert.Null(dto);
    }

    [Fact]
    public async Task GetEventsAsync_FiltersByDateRangeOverlap()
    {
        var db = NewDb();
        db.Users.Add(new User { Id = 1, Username = "manager", Email = "manager@test.local", PasswordHash = "x", HoTen = "Manager" });
        db.SuKien.AddRange(
            new SuKien { Id = 1, TieuDe = "In range", ThoiGianBatDau = new DateTime(2026, 9, 5), ThoiGianKetThuc = new DateTime(2026, 9, 5, 1, 0, 0), NguoiTaoId = 1 },
            new SuKien { Id = 2, TieuDe = "Out of range", ThoiGianBatDau = new DateTime(2026, 10, 5), ThoiGianKetThuc = new DateTime(2026, 10, 5, 1, 0, 0), NguoiTaoId = 1 }
        );
        db.SaveChanges();
        var service = new SuKienService(db);

        var events = await service.GetEventsAsync(new DateTime(2026, 9, 1), new DateTime(2026, 9, 30, 23, 59, 59), phongBanId: null);

        Assert.Single(events);
        Assert.Equal("In range", events[0].TieuDe);
    }
}
