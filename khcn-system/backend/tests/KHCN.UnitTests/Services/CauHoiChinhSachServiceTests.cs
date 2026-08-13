using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class CauHoiChinhSachServiceTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    private static User SeedUser(KhcnDbContext db, long id, string username)
    {
        var u = new User { Id = id, Username = username, Email = $"{username}@test.local", PasswordHash = "x", HoTen = username };
        db.Users.Add(u);
        return u;
    }

    [Fact]
    public async Task AddAnswerAsync_SetsQuestionStatusToAnswered()
    {
        var db = NewDb();
        SeedUser(db, 1, "asker");
        SeedUser(db, 2, "responder");
        db.CauHoiChinhSach.Add(new CauHoiChinhSach { Id = 1, TieuDe = "T", NoiDung = "N", NguoiHoiId = 1, TrangThai = "MO" });
        db.SaveChanges();
        var service = new CauHoiChinhSachService(db);

        var (success, error, answer) = await service.AddAnswerAsync(1, new CauTraLoiCreateRequest { NoiDung = "Trả lời" }, nguoiTraLoiId: 2);

        Assert.True(success);
        Assert.Null(error);
        Assert.NotNull(answer);

        var question = await service.GetByIdAsync(1);
        Assert.Equal("DA_TRA_LOI", question!.TrangThai);
        Assert.Single(question.CauTraLoi);
    }

    [Fact]
    public async Task DeleteAsync_ByNonAuthorNonAdmin_IsForbidden()
    {
        var db = NewDb();
        SeedUser(db, 1, "asker");
        SeedUser(db, 2, "other");
        db.CauHoiChinhSach.Add(new CauHoiChinhSach { Id = 1, TieuDe = "T", NoiDung = "N", NguoiHoiId = 1, TrangThai = "MO" });
        db.SaveChanges();
        var service = new CauHoiChinhSachService(db);

        var (success, forbidden) = await service.DeleteAsync(1, currentUserId: 2, isAdmin: false);

        Assert.False(success);
        Assert.True(forbidden);
    }

    [Fact]
    public async Task DeleteAsync_ByAuthor_Succeeds()
    {
        var db = NewDb();
        SeedUser(db, 1, "asker");
        db.CauHoiChinhSach.Add(new CauHoiChinhSach { Id = 1, TieuDe = "T", NoiDung = "N", NguoiHoiId = 1, TrangThai = "MO" });
        db.SaveChanges();
        var service = new CauHoiChinhSachService(db);

        var (success, forbidden) = await service.DeleteAsync(1, currentUserId: 1, isAdmin: false);

        Assert.True(success);
        Assert.False(forbidden);
        Assert.Null(await service.GetByIdAsync(1));
    }
}
