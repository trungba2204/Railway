using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IPartyCellService
{
    Task<List<DangUyDto>> GetDangUyAsync();
    Task<DangUyDto> CreateDangUyAsync(DangUyCreateRequest request);

    Task<List<ChiBoListDto>> GetChiBoAsync(long? dangUyId);
    Task<ChiBoDto?> GetChiBoByIdAsync(long id);
    Task<ChiBoDto> CreateChiBoAsync(ChiBoCreateRequest request);

    Task<(bool Success, string? Error)> AddMemberAsync(long chiBoId, ChiBoAddMemberRequest request);
    Task<bool> RemoveMemberAsync(long chiBoId, long userId);
}
