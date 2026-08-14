using System.Text;
using Microsoft.EntityFrameworkCore;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;
using KHCN.Infrastructure.Services;

namespace KHCN.UnitTests.Services;

public class MediaServiceTests
{
    private static KhcnDbContext NewDb()
    {
        var options = new DbContextOptionsBuilder<KhcnDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        return new KhcnDbContext(options);
    }

    private static string NewTempStorageRoot()
    {
        var path = Path.Combine(Path.GetTempPath(), "khcn-media-tests", Guid.NewGuid().ToString());
        Directory.CreateDirectory(path);
        return path;
    }

    [Fact]
    public async Task UploadItemAsync_RejectsUnsupportedExtension()
    {
        var db = NewDb();
        db.Users.Add(new User { Id = 1, Username = "u", Email = "u@test.local", PasswordHash = "x", HoTen = "U" });
        db.SaveChanges();
        var service = new MediaService(db);
        using var content = new MemoryStream(Encoding.UTF8.GetBytes("fake"));

        var (success, error, dto) = await service.UploadItemAsync(
            albumId: null, originalFileName: "malware.exe", contentType: "application/octet-stream",
            fileSize: content.Length, content: content, caption: null, uploaderId: 1, storageRoot: NewTempStorageRoot());

        Assert.False(success);
        Assert.NotNull(error);
        Assert.Null(dto);
    }

    [Fact]
    public async Task UploadItemAsync_ValidImage_SavesAndAttachesToAlbum()
    {
        var db = NewDb();
        db.Users.Add(new User { Id = 1, Username = "u", Email = "u@test.local", PasswordHash = "x", HoTen = "U" });
        db.SaveChanges();
        var service = new MediaService(db);
        var album = await service.CreateAlbumAsync("Album test", null);
        using var content = new MemoryStream(Encoding.UTF8.GetBytes("fake-image-bytes"));
        var storageRoot = NewTempStorageRoot();

        var (success, error, dto) = await service.UploadItemAsync(
            albumId: album.Id, originalFileName: "photo.jpg", contentType: "image/jpeg",
            fileSize: content.Length, content: content, caption: "Ảnh test", uploaderId: 1, storageRoot: storageRoot);

        Assert.True(success);
        Assert.Null(error);
        Assert.NotNull(dto);

        var albumDetail = await service.GetAlbumByIdAsync(album.Id);
        Assert.Single(albumDetail!.Items);
        Assert.Equal("Ảnh test", albumDetail.Items[0].Caption);
    }

    [Fact]
    public async Task GetFileInfoAsync_ReturnsPathForServingTheRealUploadedFile()
    {
        var db = NewDb();
        db.Users.Add(new User { Id = 1, Username = "u", Email = "u@test.local", PasswordHash = "x", HoTen = "U" });
        db.SaveChanges();
        var service = new MediaService(db);
        var album = await service.CreateAlbumAsync("Album", null);
        using var content = new MemoryStream(Encoding.UTF8.GetBytes("fake-image-bytes"));
        var storageRoot = NewTempStorageRoot();
        var (_, _, uploaded) = await service.UploadItemAsync(album.Id, "photo.jpg", "image/jpeg", content.Length, content, null, 1, storageRoot);

        var info = await service.GetFileInfoAsync(uploaded!.Id, storageRoot);

        Assert.NotNull(info);
        Assert.True(File.Exists(info!.FullPath));
        Assert.Equal("image/jpeg", info.ContentType);
    }

    [Fact]
    public async Task GetAlbumsAsync_ReturnsPhotoCount()
    {
        var db = NewDb();
        db.Users.Add(new User { Id = 1, Username = "u", Email = "u@test.local", PasswordHash = "x", HoTen = "U" });
        db.MediaAlbum.Add(new MediaAlbum { Id = 1, Ten = "Album A" });
        db.MediaItem.AddRange(
            new MediaItem { Id = 1, AlbumId = 1, FileName = "a.jpg", FilePath = "a.jpg", ContentType = "image/jpeg", FileSize = 1, NguoiTaiLenId = 1 },
            new MediaItem { Id = 2, AlbumId = 1, FileName = "b.jpg", FilePath = "b.jpg", ContentType = "image/jpeg", FileSize = 1, NguoiTaiLenId = 1 }
        );
        db.SaveChanges();
        var service = new MediaService(db);

        var albums = await service.GetAlbumsAsync();

        Assert.Equal(2, albums[0].SoAnh);
    }
}
