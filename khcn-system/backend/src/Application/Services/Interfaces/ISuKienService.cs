using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface ISuKienService
{
    Task<List<SuKienDto>> GetEventsAsync(DateTime from, DateTime to, long? phongBanId);
    Task<SuKienDto?> GetByIdAsync(long id);
    Task<(bool Success, string? Error, SuKienDto? Dto)> CreateAsync(SuKienCreateRequest request, long nguoiTaoId);
    Task<(bool Success, string? Error)> UpdateAsync(long id, SuKienCreateRequest request);
    Task<bool> DeleteAsync(long id);
}
