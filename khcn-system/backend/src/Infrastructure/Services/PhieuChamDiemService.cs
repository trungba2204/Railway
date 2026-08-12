using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class PhieuChamDiemService : IPhieuChamDiemService
{
    private readonly KhcnDbContext _db;

    public PhieuChamDiemService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<List<PhieuChamDiemListDto>> GetByHoiDongAsync(long hoiDongId)
    {
        return await _db.PhieuChamDiem
            .AsNoTracking()
            .Where(p => p.HoiDongId == hoiDongId && !p.IsDeleted)
            .Select(p => new PhieuChamDiemListDto
            {
                Id = p.Id,
                HoiDongId = p.HoiDongId,
                CaNhanId = p.CaNhanId,
                DiemNoiDung = p.DiemNoiDung,
                DiemNangLuc = p.DiemNangLuc,
                TongDiem = p.TongDiem,
                CaNhanHoTen = p.CaNhan!.HoTen,
                CreatedAt = p.CreatedAt,
                UpdatedAt = p.UpdatedAt
            })
            .ToListAsync();
    }

    public async Task<PhieuChamDiemDetailDto?> GetByIdAsync(long id)
    {
        var phieu = await _db.PhieuChamDiem
            .AsNoTracking()
            .Include(p => p.CaNhan)
            .FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);

        return phieu == null ? null : MapToDetailDto(phieu);
    }

    public async Task<(bool Success, string? Error, PhieuChamDiemDetailDto? Dto)> CreateAsync(CreatePhieuChamDiemRequest request)
    {
        var canhan = await _db.CaNhan.FirstOrDefaultAsync(c => c.Id == request.CaNhanId);
        if (canhan == null)
            return (false, "Cá nhân không tồn tại", null);

        var phieu = new PhieuChamDiem
        {
            HoiDongId = request.HoiDongId,
            CaNhanId = request.CaNhanId,
            DiemNoiDung = request.DiemNoiDung,
            DiemNangLuc = request.DiemNangLuc,
            TongDiem = request.TongDiem ?? 0,
            ChiTietDiemJson = request.ChiTietDiemJson
        };

        _db.PhieuChamDiem.Add(phieu);
        await _db.SaveChangesAsync();

        phieu.CaNhan = canhan;
        return (true, null, MapToDetailDto(phieu));
    }

    public async Task<bool> UpdateAsync(long id, UpdatePhieuChamDiemRequest request)
    {
        var phieu = await _db.PhieuChamDiem.FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);
        if (phieu == null)
            return false;

        phieu.DiemNoiDung = request.DiemNoiDung ?? phieu.DiemNoiDung;
        phieu.DiemNangLuc = request.DiemNangLuc ?? phieu.DiemNangLuc;
        phieu.TongDiem = request.TongDiem ?? phieu.TongDiem;
        phieu.ChiTietDiemJson = request.ChiTietDiemJson ?? phieu.ChiTietDiemJson;

        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(long id)
    {
        var phieu = await _db.PhieuChamDiem.FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted);
        if (phieu == null)
            return false;

        phieu.IsDeleted = true;
        await _db.SaveChangesAsync();
        return true;
    }

    private static PhieuChamDiemDetailDto MapToDetailDto(PhieuChamDiem p) => new()
    {
        Id = p.Id,
        HoiDongId = p.HoiDongId,
        CaNhanId = p.CaNhanId,
        DiemNoiDung = p.DiemNoiDung,
        DiemNangLuc = p.DiemNangLuc,
        TongDiem = p.TongDiem,
        ChiTietDiemJson = p.ChiTietDiemJson,
        CaNhanHoTen = p.CaNhan?.HoTen,
        CreatedAt = p.CreatedAt,
        UpdatedAt = p.UpdatedAt
    };
}
