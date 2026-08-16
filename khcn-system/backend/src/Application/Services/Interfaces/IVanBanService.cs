using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IVanBanService
{
    Task<List<VanBanListDto>> GetAllAsync(short? nam, string? status, bool includeUnpublished);
    Task<VanBanDto?> GetByIdAsync(long id, bool includeUnpublished);
    Task<VanBanDto> CreateAsync(VanBanCreateRequest request, long currentUserId);
    Task<bool> UpdateAsync(long id, VanBanCreateRequest request);
    Task<(bool Success, string? Error, string? TrangThai)> SubmitAsync(long id);
    Task<(bool Success, string? Error, string? TrangThai)> ApproveAsync(long id, long approverId);
    Task<(bool Success, string? Error, string? TrangThai)> RejectAsync(long id, string lyDo);
}
