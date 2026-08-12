using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IAuthService
{
    Task<(bool Success, string? Error, LoginResponse? Response)> LoginAsync(LoginRequest request);

    Task<CurrentUserDto?> GetCurrentUserAsync(long userId);
}
