using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class PartyCellService : IPartyCellService
{
    private readonly KhcnDbContext _db;

    public PartyCellService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<List<DangUyDto>> GetDangUyAsync()
    {
        var items = await _db.DangUy.AsNoTracking()
            .Include(d => d.ChiBo)
            .Where(d => !d.IsDeleted)
            .OrderBy(d => d.Ten)
            .ToListAsync();

        return items.Select(d => new DangUyDto
        {
            Id = d.Id,
            Ten = d.Ten,
            MoTa = d.MoTa,
            SoChiBo = d.ChiBo.Count(c => !c.IsDeleted),
        }).ToList();
    }

    public async Task<DangUyDto> CreateDangUyAsync(DangUyCreateRequest request)
    {
        var d = new DangUy { Ten = request.Ten, MoTa = request.MoTa };
        _db.DangUy.Add(d);
        await _db.SaveChangesAsync();
        return new DangUyDto { Id = d.Id, Ten = d.Ten, MoTa = d.MoTa, SoChiBo = 0 };
    }

    public async Task<List<ChiBoListDto>> GetChiBoAsync(long? dangUyId)
    {
        var query = _db.ChiBo.AsNoTracking()
            .Include(c => c.DangUy)
            .Include(c => c.ThanhVien)
            .Where(c => !c.IsDeleted);

        if (dangUyId.HasValue)
            query = query.Where(c => c.DangUyId == dangUyId);

        var items = await query.OrderBy(c => c.Ten).ToListAsync();

        return items.Select(c => new ChiBoListDto
        {
            Id = c.Id,
            Ten = c.Ten,
            DangUyId = c.DangUyId,
            DangUyTen = c.DangUy?.Ten,
            SoThanhVien = c.ThanhVien.Count(t => !t.IsDeleted),
        }).ToList();
    }

    public async Task<ChiBoDto?> GetChiBoByIdAsync(long id)
    {
        var c = await _db.ChiBo.AsNoTracking()
            .Include(x => x.DangUy)
            .Include(x => x.ThanhVien.Where(t => !t.IsDeleted))
                .ThenInclude(t => t.User)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

        if (c == null) return null;

        return new ChiBoDto
        {
            Id = c.Id,
            Ten = c.Ten,
            DangUyId = c.DangUyId,
            DangUyTen = c.DangUy?.Ten,
            SoThanhVien = c.ThanhVien.Count,
            ThanhVien = c.ThanhVien.Select(t => new ChiBoThanhVienDto
            {
                Id = t.Id,
                UserId = t.UserId,
                UserHoTen = t.User?.HoTen,
                VaiTro = t.VaiTro,
            }).ToList(),
        };
    }

    public async Task<ChiBoDto> CreateChiBoAsync(ChiBoCreateRequest request)
    {
        var c = new ChiBo { Ten = request.Ten, DangUyId = request.DangUyId };
        _db.ChiBo.Add(c);
        await _db.SaveChangesAsync();
        return (await GetChiBoByIdAsync(c.Id))!;
    }

    public async Task<(bool Success, string? Error)> AddMemberAsync(long chiBoId, ChiBoAddMemberRequest request)
    {
        var chiBo = await _db.ChiBo.FirstOrDefaultAsync(c => c.Id == chiBoId && !c.IsDeleted);
        if (chiBo == null) return (false, "Không tìm thấy chi bộ.");

        var alreadyMember = await _db.ChiBoThanhVien
            .AnyAsync(t => t.ChiBoId == chiBoId && t.UserId == request.UserId && !t.IsDeleted);
        if (alreadyMember)
            return (false, "Người dùng đã là thành viên của chi bộ này.");

        _db.ChiBoThanhVien.Add(new ChiBoThanhVien { ChiBoId = chiBoId, UserId = request.UserId, VaiTro = request.VaiTro });
        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<bool> RemoveMemberAsync(long chiBoId, long userId)
    {
        var member = await _db.ChiBoThanhVien
            .FirstOrDefaultAsync(t => t.ChiBoId == chiBoId && t.UserId == userId && !t.IsDeleted);
        if (member == null) return false;

        member.IsDeleted = true;
        await _db.SaveChangesAsync();
        return true;
    }
}
