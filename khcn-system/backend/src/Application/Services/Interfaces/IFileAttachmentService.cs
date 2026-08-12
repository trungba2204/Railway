using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IFileAttachmentService
{
    bool IsAllowedEntityType(string entityType);

    Task<List<FileAttachmentDto>> GetByEntityAsync(string entityType, long entityId);

    Task<(bool Success, string? Error, FileUploadResultDto? Dto)> UploadAsync(
        string entityType,
        long entityId,
        string originalFileName,
        string contentType,
        long fileSize,
        Stream content,
        string storageRoot);

    Task<FileDownloadInfo?> GetDownloadInfoAsync(long id, string storageRoot);

    Task<bool> DeleteAsync(long id, string storageRoot);
}
