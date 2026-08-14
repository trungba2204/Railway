using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class PhongBanService : IPhongBanService
{
    private readonly KhcnDbContext _db;

    public PhongBanService(KhcnDbContext db)
    {
        _db = db;
    }

    private static PhongBanDto ToDto(PhongBan p) => new()
    {
        Id = p.Id,
        MaPhongBan = p.MaPhongBan,
        TenPhongBan = p.TenPhongBan,
        MoTa = p.MoTa,
        ParentPhongBanId = p.ParentPhongBanId,
    };

    public async Task<List<PhongBanDto>> GetAllAsync()
    {
        var items = await _db.PhongBan.AsNoTracking()
            .Where(p => !p.IsDeleted)
            .OrderBy(p => p.TenPhongBan)
            .ToListAsync();

        return items.Select(ToDto).ToList();
    }

    public async Task<PhongBanDto> CreateAsync(PhongBanCreateRequest request)
    {
        var p = new PhongBan
        {
            MaPhongBan = request.MaPhongBan,
            TenPhongBan = request.TenPhongBan,
            MoTa = request.MoTa,
            ParentPhongBanId = request.ParentPhongBanId,
        };

        _db.PhongBan.Add(p);
        await _db.SaveChangesAsync();
        return ToDto(p);
    }

    public async Task<bool> UpdateAsync(long id, PhongBanCreateRequest request)
    {
        var p = await _db.PhongBan.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
        if (p == null) return false;

        p.MaPhongBan = request.MaPhongBan;
        p.TenPhongBan = request.TenPhongBan;
        p.MoTa = request.MoTa;
        p.ParentPhongBanId = request.ParentPhongBanId;

        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<(bool Success, string? Error)> DeleteAsync(long id)
    {
        var p = await _db.PhongBan.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
        if (p == null) return (false, null);

        var hasChildren = await _db.PhongBan.AnyAsync(x => x.ParentPhongBanId == id && !x.IsDeleted);
        if (hasChildren)
            return (false, "Không thể xoá phòng ban đang có đơn vị con.");

        var hasUsers = await _db.Users.AnyAsync(u => u.PhongBanId == id && !u.IsDeleted);
        if (hasUsers)
            return (false, "Không thể xoá phòng ban đang có nhân sự.");

        p.IsDeleted = true;
        await _db.SaveChangesAsync();
        return (true, null);
    }
}
