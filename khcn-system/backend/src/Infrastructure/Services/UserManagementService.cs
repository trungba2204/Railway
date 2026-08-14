using Microsoft.EntityFrameworkCore;
using KHCN.Application.Common;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class UserManagementService : IUserManagementService
{
    private readonly KhcnDbContext _db;

    public UserManagementService(KhcnDbContext db)
    {
        _db = db;
    }

    private static UserListDto ToListDto(User u) => new()
    {
        Id = u.Id,
        Username = u.Username,
        HoTen = u.HoTen,
        Email = u.Email,
        PhongBanTen = u.PhongBan?.TenPhongBan,
        Roles = u.UserRoles.Select(ur => ur.Role?.Code).Where(c => c != null).Select(c => c!).ToList(),
        IsActive = u.IsActive,
    };

    public async Task<List<UserListDto>> GetAllAsync(long? phongBanId, string? q)
    {
        var query = _db.Users.AsNoTracking()
            .Include(u => u.PhongBan)
            .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
            .Where(u => !u.IsDeleted);

        if (phongBanId.HasValue)
            query = query.Where(u => u.PhongBanId == phongBanId);

        if (!string.IsNullOrEmpty(q))
            query = query.Where(u => u.HoTen.Contains(q) || u.Username.Contains(q));

        var users = await query.OrderBy(u => u.HoTen).ToListAsync();
        return users.Select(ToListDto).ToList();
    }

    public async Task<UserDto?> GetByIdAsync(long id)
    {
        var u = await _db.Users.AsNoTracking()
            .Include(x => x.PhongBan)
            .Include(x => x.UserRoles).ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

        if (u == null) return null;

        return new UserDto
        {
            Id = u.Id,
            Username = u.Username,
            HoTen = u.HoTen,
            Email = u.Email,
            PhongBanTen = u.PhongBan?.TenPhongBan,
            Roles = u.UserRoles.Select(ur => ur.Role?.Code).Where(c => c != null).Select(c => c!).ToList(),
            RoleIds = u.UserRoles.Select(ur => ur.RoleId).ToList(),
            IsActive = u.IsActive,
            DienThoai = u.DienThoai,
            HocHamHocVi = u.HocHamHocVi,
            PhongBanId = u.PhongBanId,
            CreatedAt = u.CreatedAt,
        };
    }

    public async Task<(bool Success, string? Error, UserDto? Dto)> CreateAsync(UserCreateRequest request)
    {
        var usernameTaken = await _db.Users.AnyAsync(u => u.Username == request.Username && !u.IsDeleted);
        if (usernameTaken)
            return (false, "Tên đăng nhập đã được sử dụng.", null);

        var user = new User
        {
            Username = request.Username,
            Email = request.Email,
            HoTen = request.HoTen,
            PasswordHash = PasswordHasher.Hash(request.InitialPassword),
            PhongBanId = request.PhongBanId,
            IsActive = true,
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        foreach (var roleId in request.RoleIds.Distinct())
            _db.UserRoles.Add(new UserRole { UserId = user.Id, RoleId = roleId });

        await _db.SaveChangesAsync();

        return (true, null, await GetByIdAsync(user.Id));
    }

    public async Task<bool> UpdateRolesAsync(long id, List<long> roleIds)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == id && !u.IsDeleted);
        if (user == null) return false;

        var existing = _db.UserRoles.Where(ur => ur.UserId == id);
        _db.UserRoles.RemoveRange(existing);

        foreach (var roleId in roleIds.Distinct())
            _db.UserRoles.Add(new UserRole { UserId = id, RoleId = roleId });

        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> SetActiveAsync(long id, bool isActive)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == id && !u.IsDeleted);
        if (user == null) return false;

        user.IsActive = isActive;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<List<RoleDto>> GetRolesAsync()
    {
        return await _db.Roles.AsNoTracking()
            .OrderBy(r => r.Id)
            .Select(r => new RoleDto { Id = r.Id, Code = r.Code, Name = r.Name })
            .ToListAsync();
    }
}
