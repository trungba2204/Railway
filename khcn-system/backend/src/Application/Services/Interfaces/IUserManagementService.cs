using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IUserManagementService
{
    Task<List<UserListDto>> GetAllAsync(long? phongBanId, string? q);
    Task<UserDto?> GetByIdAsync(long id);
    Task<(bool Success, string? Error, UserDto? Dto)> CreateAsync(UserCreateRequest request);
    Task<bool> UpdateRolesAsync(long id, List<long> roleIds);
    Task<bool> SetActiveAsync(long id, bool isActive);
    Task<List<RoleDto>> GetRolesAsync();
}
