using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IHoiDongService
{
    Task<List<VaiTroHoiDongDto>> GetVaiTroListAsync();

    Task<List<LoaiHoiDongDto>> GetLoaiListAsync();

    Task<List<HoiDongListDto>> GetAllAsync(byte? loaiHoiDongId, long? nhiemVuId);

    Task<HoiDongDetailDto?> GetByIdAsync(long id);

    Task<(bool Success, string? Error, HoiDongDetailDto? Dto)> CreateAsync(CreateHoiDongRequest request);

    Task<(bool Success, string? Error, long? MemberId)> AddMemberAsync(long hoiDongId, AddMemberRequest request);

    Task<bool> RemoveMemberAsync(long hoiDongId, long memberId);

    Task<string?> ConcludeAsync(long id, ConcludeHoiDongRequest request);
}
