using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IMediaService
{
    Task<List<MediaAlbumListDto>> GetAlbumsAsync();
    Task<MediaAlbumDto?> GetAlbumByIdAsync(long id);
    Task<MediaAlbumListDto> CreateAlbumAsync(string ten, string? moTa);
    Task<(bool Success, string? Error, MediaItemDto? Dto)> UploadItemAsync(
        long? albumId, string originalFileName, string contentType, long fileSize, Stream content, string? caption, long uploaderId, string storageRoot);
    Task<bool> DeleteItemAsync(long id, string storageRoot);
    Task<FileDownloadInfo?> GetFileInfoAsync(long id, string storageRoot);
}
