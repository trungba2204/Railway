using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface ICauHoiChinhSachService
{
    Task<List<CauHoiListDto>> GetAllAsync(string? status);
    Task<CauHoiDto?> GetByIdAsync(long id);
    Task<CauHoiDto> CreateAsync(CauHoiCreateRequest request, long nguoiHoiId);
    Task<(bool Success, string? Error, CauTraLoiDto? Dto)> AddAnswerAsync(long cauHoiId, CauTraLoiCreateRequest request, long nguoiTraLoiId);
    Task<(bool Success, bool Forbidden)> DeleteAsync(long id, long currentUserId, bool isAdmin);
}
