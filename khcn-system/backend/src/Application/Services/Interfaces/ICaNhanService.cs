using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface ICaNhanService
{
    Task<List<CaNhanListDto>> GetAllAsync(string? hoTen);

    Task<CaNhanDetailDto?> GetByIdAsync(long id);
}
