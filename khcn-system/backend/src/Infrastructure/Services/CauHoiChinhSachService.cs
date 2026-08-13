using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class CauHoiChinhSachService : ICauHoiChinhSachService
{
    private readonly KhcnDbContext _db;

    public CauHoiChinhSachService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<List<CauHoiListDto>> GetAllAsync(string? status)
    {
        var query = _db.CauHoiChinhSach.AsNoTracking()
            .Include(c => c.NguoiHoi)
            .Include(c => c.CauTraLoi)
            .Where(c => !c.IsDeleted);

        if (!string.IsNullOrEmpty(status))
            query = query.Where(c => c.TrangThai == status);

        var items = await query.OrderByDescending(c => c.CreatedAt).ToListAsync();

        return items.Select(c => new CauHoiListDto
        {
            Id = c.Id,
            TieuDe = c.TieuDe,
            TrangThai = c.TrangThai,
            NguoiHoiHoTen = c.NguoiHoi?.HoTen,
            CreatedAt = c.CreatedAt,
            SoCauTraLoi = c.CauTraLoi.Count(a => !a.IsDeleted),
        }).ToList();
    }

    public async Task<CauHoiDto?> GetByIdAsync(long id)
    {
        var c = await _db.CauHoiChinhSach.AsNoTracking()
            .Include(x => x.NguoiHoi)
            .Include(x => x.CauTraLoi.Where(a => !a.IsDeleted))
                .ThenInclude(a => a.NguoiTraLoi)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

        if (c == null) return null;

        return new CauHoiDto
        {
            Id = c.Id,
            TieuDe = c.TieuDe,
            NoiDung = c.NoiDung,
            TrangThai = c.TrangThai,
            NguoiHoiId = c.NguoiHoiId,
            NguoiHoiHoTen = c.NguoiHoi?.HoTen,
            CreatedAt = c.CreatedAt,
            SoCauTraLoi = c.CauTraLoi.Count,
            CauTraLoi = c.CauTraLoi
                .OrderBy(a => a.CreatedAt)
                .Select(a => new CauTraLoiDto
                {
                    Id = a.Id,
                    NoiDung = a.NoiDung,
                    NguoiTraLoiId = a.NguoiTraLoiId,
                    NguoiTraLoiHoTen = a.NguoiTraLoi?.HoTen,
                    CreatedAt = a.CreatedAt,
                })
                .ToList(),
        };
    }

    public async Task<CauHoiDto> CreateAsync(CauHoiCreateRequest request, long nguoiHoiId)
    {
        var c = new CauHoiChinhSach
        {
            TieuDe = request.TieuDe,
            NoiDung = request.NoiDung,
            NguoiHoiId = nguoiHoiId,
            TrangThai = "MO",
        };

        _db.CauHoiChinhSach.Add(c);
        await _db.SaveChangesAsync();

        return (await GetByIdAsync(c.Id))!;
    }

    public async Task<(bool Success, string? Error, CauTraLoiDto? Dto)> AddAnswerAsync(long cauHoiId, CauTraLoiCreateRequest request, long nguoiTraLoiId)
    {
        var question = await _db.CauHoiChinhSach.FirstOrDefaultAsync(c => c.Id == cauHoiId && !c.IsDeleted);
        if (question == null) return (false, null, null);

        var answer = new CauTraLoiChinhSach
        {
            CauHoiId = cauHoiId,
            NoiDung = request.NoiDung,
            NguoiTraLoiId = nguoiTraLoiId,
        };
        _db.CauTraLoiChinhSach.Add(answer);
        question.TrangThai = "DA_TRA_LOI";

        await _db.SaveChangesAsync();

        return (true, null, new CauTraLoiDto
        {
            Id = answer.Id,
            NoiDung = answer.NoiDung,
            NguoiTraLoiId = answer.NguoiTraLoiId,
            CreatedAt = answer.CreatedAt,
        });
    }

    public async Task<(bool Success, bool Forbidden)> DeleteAsync(long id, long currentUserId, bool isAdmin)
    {
        var question = await _db.CauHoiChinhSach
            .Include(c => c.CauTraLoi)
            .FirstOrDefaultAsync(c => c.Id == id && !c.IsDeleted);

        if (question == null) return (false, false);

        if (!isAdmin && question.NguoiHoiId != currentUserId)
            return (false, true);

        if (!isAdmin && question.CauTraLoi.Any(a => !a.IsDeleted))
            return (false, true);

        question.IsDeleted = true;
        await _db.SaveChangesAsync();
        return (true, false);
    }
}
