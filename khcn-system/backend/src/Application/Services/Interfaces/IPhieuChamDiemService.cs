using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IPhieuChamDiemService
{
    Task<List<PhieuChamDiemListDto>> GetByHoiDongAsync(long hoiDongId);

    Task<PhieuChamDiemDetailDto?> GetByIdAsync(long id);

    Task<(bool Success, string? Error, PhieuChamDiemDetailDto? Dto)> CreateAsync(CreatePhieuChamDiemRequest request);

    Task<bool> UpdateAsync(long id, UpdatePhieuChamDiemRequest request);

    Task<bool> DeleteAsync(long id);
}
