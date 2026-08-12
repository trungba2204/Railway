using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IBaoCaoService
{
    Task<List<BaoCaoListDto>> GetByNhiemVuAsync(long nhiemVuId);

    Task<BaoCaoDetailDto?> GetByIdAsync(long id);

    Task<(bool Success, string? Error, BaoCaoDetailDto? Dto)> CreateAsync(CreateBaoCaoRequest request);

    Task<bool> UpdateAsync(long id, UpdateBaoCaoRequest request);

    Task<(bool Success, string? Error, string? TrangThai)> SubmitAsync(long id);

    Task<string?> ApproveAsync(long id);

    Task<bool> DeleteAsync(long id);
}
