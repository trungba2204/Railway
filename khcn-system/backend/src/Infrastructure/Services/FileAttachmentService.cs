using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class FileAttachmentService : IFileAttachmentService
{
    private static readonly HashSet<string> AllowedEntityTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "NhiemVu", "BaoCao", "HoiDong", "VanBan"
    };

    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".jpg", ".jpeg", ".png", ".zip", ".rar"
    };

    private const long MaxFileSize = 20 * 1024 * 1024; // 20 MB

    private readonly KhcnDbContext _db;

    public FileAttachmentService(KhcnDbContext db)
    {
        _db = db;
    }

    public bool IsAllowedEntityType(string entityType) => AllowedEntityTypes.Contains(entityType);

    public async Task<List<FileAttachmentDto>> GetByEntityAsync(string entityType, long entityId)
    {
        return await _db.TaiLieuDinhKem
            .AsNoTracking()
            .Where(f => f.EntityType == entityType && f.EntityId == entityId && !f.IsDeleted)
            .OrderByDescending(f => f.CreatedAt)
            .Select(f => new FileAttachmentDto
            {
                Id = f.Id,
                FileName = f.FileName,
                ContentType = f.ContentType,
                FileSize = f.FileSize,
                CreatedAt = f.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<(bool Success, string? Error, FileUploadResultDto? Dto)> UploadAsync(
        string entityType,
        long entityId,
        string originalFileName,
        string contentType,
        long fileSize,
        Stream content,
        string storageRoot)
    {
        if (!IsAllowedEntityType(entityType))
            return (false, "Loại đối tượng không hợp lệ", null);

        if (fileSize == 0)
            return (false, "Vui lòng chọn file", null);

        if (fileSize > MaxFileSize)
            return (false, "File vượt quá kích thước cho phép (20MB)", null);

        var extension = Path.GetExtension(originalFileName);
        if (!AllowedExtensions.Contains(extension))
            return (false, "Định dạng file không được hỗ trợ", null);

        var entityFolder = Path.Combine(storageRoot, entityType, entityId.ToString());
        Directory.CreateDirectory(entityFolder);

        var safeFileName = $"{Guid.NewGuid()}{extension}";
        var fullPath = Path.Combine(entityFolder, safeFileName);

        await using (var stream = new FileStream(fullPath, FileMode.Create))
        {
            await content.CopyToAsync(stream);
        }

        var relativePath = Path.Combine(entityType, entityId.ToString(), safeFileName);

        var attachment = new TaiLieuDinhKem
        {
            EntityType = entityType,
            EntityId = entityId,
            FileName = originalFileName,
            FilePath = relativePath,
            ContentType = contentType,
            FileSize = fileSize
        };

        _db.TaiLieuDinhKem.Add(attachment);
        await _db.SaveChangesAsync();

        return (true, null, new FileUploadResultDto { Id = attachment.Id, FileName = attachment.FileName });
    }

    public async Task<FileDownloadInfo?> GetDownloadInfoAsync(long id, string storageRoot)
    {
        var attachment = await _db.TaiLieuDinhKem
            .AsNoTracking()
            .FirstOrDefaultAsync(f => f.Id == id && !f.IsDeleted);

        if (attachment == null)
            return null;

        var fullPath = Path.Combine(storageRoot, attachment.FilePath);
        if (!File.Exists(fullPath))
            return null;

        return new FileDownloadInfo
        {
            FullPath = fullPath,
            ContentType = attachment.ContentType,
            FileName = attachment.FileName
        };
    }

    public async Task<bool> DeleteAsync(long id, string storageRoot)
    {
        var attachment = await _db.TaiLieuDinhKem.FirstOrDefaultAsync(f => f.Id == id && !f.IsDeleted);
        if (attachment == null)
            return false;

        var fullPath = Path.Combine(storageRoot, attachment.FilePath);
        if (File.Exists(fullPath))
            File.Delete(fullPath);

        attachment.IsDeleted = true;
        await _db.SaveChangesAsync();
        return true;
    }
}
