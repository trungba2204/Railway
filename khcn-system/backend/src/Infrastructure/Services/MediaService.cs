using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class MediaService : IMediaService
{
    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".jpg", ".jpeg", ".png", ".gif", ".webp", ".mp4", ".mov"
    };

    private const long MaxFileSize = 20 * 1024 * 1024; // 20 MB

    private readonly KhcnDbContext _db;

    public MediaService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<List<MediaAlbumListDto>> GetAlbumsAsync()
    {
        var albums = await _db.MediaAlbum.AsNoTracking()
            .Include(a => a.MediaItem)
            .Where(a => !a.IsDeleted)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        return albums.Select(a =>
        {
            var items = a.MediaItem.Where(i => !i.IsDeleted).ToList();
            var cover = items.OrderByDescending(i => i.CreatedAt).FirstOrDefault();
            return new MediaAlbumListDto
            {
                Id = a.Id,
                Ten = a.Ten,
                MoTa = a.MoTa,
                SoAnh = items.Count,
                CoverItemId = cover?.Id,
                CoverFileName = cover?.FileName,
            };
        }).ToList();
    }

    public async Task<MediaAlbumDto?> GetAlbumByIdAsync(long id)
    {
        var a = await _db.MediaAlbum.AsNoTracking()
            .Include(x => x.MediaItem.Where(i => !i.IsDeleted))
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

        if (a == null) return null;

        var albumCover = a.MediaItem.OrderByDescending(i => i.CreatedAt).FirstOrDefault();
        return new MediaAlbumDto
        {
            Id = a.Id,
            Ten = a.Ten,
            MoTa = a.MoTa,
            SoAnh = a.MediaItem.Count,
            CoverItemId = albumCover?.Id,
            CoverFileName = albumCover?.FileName,
            Items = a.MediaItem.OrderByDescending(i => i.CreatedAt).Select(i => new MediaItemDto
            {
                Id = i.Id,
                AlbumId = i.AlbumId,
                FileName = i.FileName,
                ContentType = i.ContentType,
                FileSize = i.FileSize,
                Caption = i.Caption,
                CreatedAt = i.CreatedAt,
            }).ToList(),
        };
    }

    public async Task<MediaAlbumListDto> CreateAlbumAsync(string ten, string? moTa)
    {
        var album = new MediaAlbum { Ten = ten, MoTa = moTa };
        _db.MediaAlbum.Add(album);
        await _db.SaveChangesAsync();
        return new MediaAlbumListDto { Id = album.Id, Ten = album.Ten, MoTa = album.MoTa, SoAnh = 0 };
    }

    public async Task<(bool Success, string? Error, MediaItemDto? Dto)> UploadItemAsync(
        long? albumId, string originalFileName, string contentType, long fileSize, Stream content, string? caption, long uploaderId, string storageRoot)
    {
        if (fileSize == 0)
            return (false, "Vui lòng chọn file", null);

        if (fileSize > MaxFileSize)
            return (false, "File vượt quá kích thước cho phép (20MB)", null);

        var extension = Path.GetExtension(originalFileName);
        if (!AllowedExtensions.Contains(extension))
            return (false, "Định dạng file không được hỗ trợ. Chỉ chấp nhận ảnh/video.", null);

        var folder = Path.Combine(storageRoot, "Media", albumId?.ToString() ?? "unfiled");
        Directory.CreateDirectory(folder);

        var safeFileName = $"{Guid.NewGuid()}{extension}";
        var fullPath = Path.Combine(folder, safeFileName);

        await using (var stream = new FileStream(fullPath, FileMode.Create))
        {
            await content.CopyToAsync(stream);
        }

        var relativePath = Path.Combine("Media", albumId?.ToString() ?? "unfiled", safeFileName);

        var item = new MediaItem
        {
            AlbumId = albumId,
            FileName = originalFileName,
            FilePath = relativePath,
            ContentType = contentType,
            FileSize = fileSize,
            Caption = caption,
            NguoiTaiLenId = uploaderId,
        };

        _db.MediaItem.Add(item);
        await _db.SaveChangesAsync();

        return (true, null, new MediaItemDto
        {
            Id = item.Id,
            AlbumId = item.AlbumId,
            FileName = item.FileName,
            ContentType = item.ContentType,
            FileSize = item.FileSize,
            Caption = item.Caption,
            CreatedAt = item.CreatedAt,
        });
    }

    public async Task<FileDownloadInfo?> GetFileInfoAsync(long id, string storageRoot)
    {
        var item = await _db.MediaItem.AsNoTracking().FirstOrDefaultAsync(i => i.Id == id && !i.IsDeleted);
        if (item == null) return null;

        var fullPath = Path.Combine(storageRoot, item.FilePath);
        if (!File.Exists(fullPath)) return null;

        return new FileDownloadInfo { FullPath = fullPath, ContentType = item.ContentType, FileName = item.FileName };
    }

    public async Task<bool> DeleteItemAsync(long id, string storageRoot)
    {
        var item = await _db.MediaItem.FirstOrDefaultAsync(i => i.Id == id && !i.IsDeleted);
        if (item == null) return false;

        var fullPath = Path.Combine(storageRoot, item.FilePath);
        if (File.Exists(fullPath))
            File.Delete(fullPath);

        item.IsDeleted = true;
        await _db.SaveChangesAsync();
        return true;
    }
}
