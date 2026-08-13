using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class SuKienService : ISuKienService
{
    private readonly KhcnDbContext _db;

    public SuKienService(KhcnDbContext db)
    {
        _db = db;
    }

    private static SuKienDto ToDto(SuKien s) => new()
    {
        Id = s.Id,
        TieuDe = s.TieuDe,
        MoTa = s.MoTa,
        ThoiGianBatDau = s.ThoiGianBatDau,
        ThoiGianKetThuc = s.ThoiGianKetThuc,
        CaNgay = s.CaNgay,
        DiaDiem = s.DiaDiem,
        PhongBanId = s.PhongBanId,
        PhongBanTen = s.PhongBan?.TenPhongBan,
        NguoiTaoId = s.NguoiTaoId,
        NguoiTaoHoTen = s.NguoiTao?.HoTen,
    };

    public async Task<List<SuKienDto>> GetEventsAsync(DateTime from, DateTime to, long? phongBanId)
    {
        var query = _db.SuKien.AsNoTracking()
            .Include(s => s.PhongBan)
            .Include(s => s.NguoiTao)
            .Where(s => !s.IsDeleted && s.ThoiGianBatDau < to && s.ThoiGianKetThuc > from);

        if (phongBanId.HasValue)
            query = query.Where(s => s.PhongBanId == phongBanId);

        var events = await query.OrderBy(s => s.ThoiGianBatDau).ToListAsync();
        return events.Select(ToDto).ToList();
    }

    public async Task<SuKienDto?> GetByIdAsync(long id)
    {
        var s = await _db.SuKien.AsNoTracking()
            .Include(x => x.PhongBan)
            .Include(x => x.NguoiTao)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

        return s == null ? null : ToDto(s);
    }

    public async Task<(bool Success, string? Error, SuKienDto? Dto)> CreateAsync(SuKienCreateRequest request, long nguoiTaoId)
    {
        if (request.ThoiGianKetThuc <= request.ThoiGianBatDau)
            return (false, "Thời gian kết thúc phải sau thời gian bắt đầu.", null);

        var s = new SuKien
        {
            TieuDe = request.TieuDe,
            MoTa = request.MoTa,
            ThoiGianBatDau = request.ThoiGianBatDau,
            ThoiGianKetThuc = request.ThoiGianKetThuc,
            CaNgay = request.CaNgay,
            DiaDiem = request.DiaDiem,
            PhongBanId = request.PhongBanId,
            NguoiTaoId = nguoiTaoId,
        };

        _db.SuKien.Add(s);
        await _db.SaveChangesAsync();

        return (true, null, await GetByIdAsync(s.Id));
    }

    public async Task<(bool Success, string? Error)> UpdateAsync(long id, SuKienCreateRequest request)
    {
        if (request.ThoiGianKetThuc <= request.ThoiGianBatDau)
            return (false, "Thời gian kết thúc phải sau thời gian bắt đầu.");

        var s = await _db.SuKien.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
        if (s == null) return (false, null);

        s.TieuDe = request.TieuDe;
        s.MoTa = request.MoTa;
        s.ThoiGianBatDau = request.ThoiGianBatDau;
        s.ThoiGianKetThuc = request.ThoiGianKetThuc;
        s.CaNgay = request.CaNgay;
        s.DiaDiem = request.DiaDiem;
        s.PhongBanId = request.PhongBanId;

        await _db.SaveChangesAsync();
        return (true, null);
    }

    public async Task<bool> DeleteAsync(long id)
    {
        var s = await _db.SuKien.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
        if (s == null) return false;

        s.IsDeleted = true;
        await _db.SaveChangesAsync();
        return true;
    }
}
