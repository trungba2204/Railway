using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using KHCN.Application.Common;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly KhcnDbContext _db;
    private readonly IConfiguration _config;

    public AuthService(KhcnDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    public async Task<(bool Success, string? Error, LoginResponse? Response)> LoginAsync(LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
            return (false, "Vui lòng nhập tên đăng nhập và mật khẩu", null);

        var user = await _db.Users
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Username == request.Username);

        if (user == null || !user.IsActive || !PasswordHasher.Verify(request.Password, user.PasswordHash))
            return (false, "Tên đăng nhập hoặc mật khẩu không đúng", null);

        var roles = user.UserRoles
            .Select(ur => ur.Role?.Code)
            .Where(code => !string.IsNullOrEmpty(code))
            .Select(code => code!)
            .ToList();

        var expiresInSeconds = 3600;
        var token = GenerateJwtToken(user.Id, user.Username, roles, expiresInSeconds);

        var response = new LoginResponse
        {
            Token = token,
            ExpiresIn = expiresInSeconds,
            User = new CurrentUserDto
            {
                Id = user.Id,
                Username = user.Username,
                HoTen = user.HoTen,
                Roles = roles
            }
        };

        return (true, null, response);
    }

    public async Task<CurrentUserDto?> GetCurrentUserAsync(long userId)
    {
        var user = await _db.Users
            .AsNoTracking()
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Id == userId && u.IsActive);

        if (user == null)
            return null;

        return new CurrentUserDto
        {
            Id = user.Id,
            Username = user.Username,
            HoTen = user.HoTen,
            Roles = user.UserRoles
                .Select(ur => ur.Role?.Code)
                .Where(code => !string.IsNullOrEmpty(code))
                .Select(code => code!)
                .ToList()
        };
    }

    private string GenerateJwtToken(long userId, string username, List<string> roles, int expiresInSeconds)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, userId.ToString()),
            new(ClaimTypes.Name, username),
        };
        claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddSeconds(expiresInSeconds),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
