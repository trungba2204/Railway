using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IPhongBanService
{
    Task<List<PhongBanDto>> GetAllAsync();
    Task<PhongBanDto> CreateAsync(PhongBanCreateRequest request);
    Task<bool> UpdateAsync(long id, PhongBanCreateRequest request);
    Task<(bool Success, string? Error)> DeleteAsync(long id);
}
