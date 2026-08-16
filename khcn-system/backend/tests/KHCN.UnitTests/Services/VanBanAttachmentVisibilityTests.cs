using Microsoft.EntityFrameworkCore;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class VanBanAttachmentVisibilityTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    [Fact]
    public async Task PublishedDocument_AttachmentIsListedAndOwned()
    {
        var db = NewDb();
        db.VanBan.Add(new VanBan { Id = 1, Nam = 2026, SoHieuVanBan = "S", TrichYeuVanBan = "T", NguoiKy = "K", NgayBanHanh = DateTime.UtcNow, TrangThai = "DA_DUYET" });
        db.TaiLieuDinhKem.Add(new TaiLieuDinhKem { Id = 100, EntityType = "VanBan", EntityId = 1, FileName = "a.pdf", FilePath = "VanBan/1/a.pdf", ContentType = "application/pdf", FileSize = 10 });
        db.SaveChanges();

        var vanBanService = new VanBanService(db);
        var fileService = new FileAttachmentService(db);

        var doc = await vanBanService.GetByIdAsync(1, includeUnpublished: false);
        Assert.NotNull(doc);

        var attachments = await fileService.GetByEntityAsync("VanBan", 1);
        Assert.Contains(attachments, a => a.Id == 100);
    }

    [Fact]
    public async Task UnpublishedDocument_ParentLookupFailsForAnonymous_SoAttachmentMustNotBeServed()
    {
        var db = NewDb();
        db.VanBan.Add(new VanBan { Id = 2, Nam = 2026, SoHieuVanBan = "S", TrichYeuVanBan = "T", NguoiKy = "K", NgayBanHanh = DateTime.UtcNow, TrangThai = "NHAP" });
        db.TaiLieuDinhKem.Add(new TaiLieuDinhKem { Id = 200, EntityType = "VanBan", EntityId = 2, FileName = "b.pdf", FilePath = "VanBan/2/b.pdf", ContentType = "application/pdf", FileSize = 10 });
        db.SaveChanges();

        var vanBanService = new VanBanService(db);

        // This replicates the controller's first gate: anonymous GetByIdAsync must return null
        // for a NHAP document, which is what makes both new endpoints 404 before ever touching
        // the attachment table -- proving the "fileId existence alone is not enough" requirement.
        var doc = await vanBanService.GetByIdAsync(2, includeUnpublished: false);
        Assert.Null(doc);
    }

    [Fact]
    public async Task FileId_NotBelongingToDocument_IsNotInItsAttachmentList()
    {
        var db = NewDb();
        db.VanBan.Add(new VanBan { Id = 3, Nam = 2026, SoHieuVanBan = "S", TrichYeuVanBan = "T", NguoiKy = "K", NgayBanHanh = DateTime.UtcNow, TrangThai = "DA_DUYET" });
        db.VanBan.Add(new VanBan { Id = 4, Nam = 2026, SoHieuVanBan = "S2", TrichYeuVanBan = "T2", NguoiKy = "K2", NgayBanHanh = DateTime.UtcNow, TrangThai = "DA_DUYET" });
        db.TaiLieuDinhKem.Add(new TaiLieuDinhKem { Id = 300, EntityType = "VanBan", EntityId = 4, FileName = "c.pdf", FilePath = "VanBan/4/c.pdf", ContentType = "application/pdf", FileSize = 10 });
        db.SaveChanges();

        var fileService = new FileAttachmentService(db);

        // fileId 300 belongs to document 4, not document 3 -- requesting it through document 3's
        // URL must not find it in document 3's attachment list.
        var attachmentsOfDoc3 = await fileService.GetByEntityAsync("VanBan", 3);
        Assert.DoesNotContain(attachmentsOfDoc3, a => a.Id == 300);
    }
}
