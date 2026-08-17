using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface INhiemVuService
{
    Task<List<NhiemVuListDto>> GetAllAsync(short? year, string? status, bool includeUnpublished);

    Task<NhiemVuDto?> GetByIdAsync(long id, bool includeUnpublished);

    Task<NhiemVuDto> CreateAsync(NhiemVuCreateRequest request);

    Task<bool> UpdateAsync(long id, NhiemVuUpdateRequest request);

    Task<string?> ChangeStatusAsync(long id, ChangeStatusRequest request);
}
