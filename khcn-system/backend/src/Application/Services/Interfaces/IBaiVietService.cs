using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IBaiVietService
{
    Task<List<BaiVietListDto>> GetAllAsync(long? danhMucId, string? status, bool includeUnpublished, long? currentUserId);
    Task<BaiVietDto?> GetByIdAsync(long id, bool includeUnpublished, long? currentUserId);
    Task<BaiVietDto> CreateAsync(BaiVietCreateRequest request, long tacGiaId);
    Task<bool> UpdateAsync(long id, BaiVietCreateRequest request, long currentUserId);
    Task<(bool Success, string? Error, string? TrangThai)> SubmitAsync(long id, long currentUserId);
    Task<(bool Success, string? Error, string? TrangThai)> ApproveAsync(long id);
    Task<(bool Success, string? Error, string? TrangThai)> RejectAsync(long id, string lyDo);
    Task<List<DanhMucBaiVietDto>> GetCategoriesAsync();
}
