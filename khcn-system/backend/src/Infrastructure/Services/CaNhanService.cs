using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class CaNhanService : ICaNhanService
{
    private readonly KhcnDbContext _db;

    public CaNhanService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<List<CaNhanListDto>> GetAllAsync(string? hoTen)
    {
        var query = _db.CaNhan.AsNoTracking().AsQueryable();

        if (!string.IsNullOrEmpty(hoTen))
            query = query.Where(c => c.HoTen.Contains(hoTen));

        return await query
            .Select(c => new CaNhanListDto
            {
                Id = c.Id,
                HoTen = c.HoTen,
                Email = c.Email,
                DienThoai = c.DienThoai,
                HocHam = c.HocHam,
                HocVi = c.HocVi,
                ChucDanh = c.ChucDanh
            })
            .ToListAsync();
    }

    public async Task<CaNhanDetailDto?> GetByIdAsync(long id)
    {
        return await _db.CaNhan
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new CaNhanDetailDto
            {
                Id = c.Id,
                HoTen = c.HoTen,
                Email = c.Email,
                DienThoai = c.DienThoai,
                HocHam = c.HocHam,
                HocVi = c.HocVi,
                ChucDanh = c.ChucDanh,
                NamSinh = c.NamSinh,
                GioiTinh = c.GioiTinh,
                CreatedAt = c.CreatedAt,
                UpdatedAt = c.UpdatedAt
            })
            .FirstOrDefaultAsync();
    }
}
