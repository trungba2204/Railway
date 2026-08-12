using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class HoiDongService : IHoiDongService
{
    private readonly KhcnDbContext _db;

    public HoiDongService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<List<VaiTroHoiDongDto>> GetVaiTroListAsync()
    {
        return await _db.VaiTroHoiDong
            .AsNoTracking()
            .Select(v => new VaiTroHoiDongDto { Id = v.Id, Ma = v.Ma, Ten = v.Ten })
            .ToListAsync();
    }

    public async Task<List<LoaiHoiDongDto>> GetLoaiListAsync()
    {
        return await _db.LoaiHoiDong
            .AsNoTracking()
            .Select(l => new LoaiHoiDongDto
            {
                Id = l.Id,
                Ma = l.Ma,
                Ten = l.Ten,
                SoLuongToiThieu = l.SoLuongToiThieu,
                SoLuongToiDa = l.SoLuongToiDa
            })
            .ToListAsync();
    }

    public async Task<List<HoiDongListDto>> GetAllAsync(byte? loaiHoiDongId, long? nhiemVuId)
    {
        var query = _db.HoiDong.AsNoTracking().Where(h => !h.IsDeleted);

        if (loaiHoiDongId.HasValue)
            query = query.Where(h => h.LoaiHoiDongId == loaiHoiDongId);

        if (nhiemVuId.HasValue)
            query = query.Where(h => h.NhiemVuId == nhiemVuId);

        return await query
            .Select(h => new HoiDongListDto
            {
                Id = h.Id,
                LoaiHoiDongId = h.LoaiHoiDongId,
                NhiemVuId = h.NhiemVuId,
                ChuyenNganh = h.ChuyenNganh,
                Nam = h.Nam,
                TrangThai = h.TrangThai,
                SoThanhVien = h.ThanhVien.Count,
                CreatedAt = h.CreatedAt
            })
            .OrderByDescending(h => h.CreatedAt)
            .ToListAsync();
    }

    public async Task<HoiDongDetailDto?> GetByIdAsync(long id)
    {
        var hd = await _db.HoiDong
            .AsNoTracking()
            .Include(h => h.ThanhVien).ThenInclude(tv => tv.CaNhan)
            .Include(h => h.ThanhVien).ThenInclude(tv => tv.VaiTro)
            .FirstOrDefaultAsync(h => h.Id == id && !h.IsDeleted);

        return hd == null ? null : MapToDetailDto(hd);
    }

    public async Task<(bool Success, string? Error, HoiDongDetailDto? Dto)> CreateAsync(CreateHoiDongRequest request)
    {
        if (request.NhiemVuId.HasValue)
        {
            var nhiemVuExists = await _db.NhiemVuKhcn.AnyAsync(n => n.Id == request.NhiemVuId && !n.IsDeleted);
            if (!nhiemVuExists)
                return (false, "Nhiệm vụ liên quan không tồn tại", null);
        }

        var hd = new HoiDong
        {
            LoaiHoiDongId = request.LoaiHoiDongId,
            NhiemVuId = request.NhiemVuId,
            ChuyenNganh = request.ChuyenNganh,
            Nam = request.Nam,
            TrangThai = "DA_THANH_LAP"
        };

        _db.HoiDong.Add(hd);
        await _db.SaveChangesAsync();

        return (true, null, MapToDetailDto(hd));
    }

    public async Task<(bool Success, string? Error, long? MemberId)> AddMemberAsync(long hoiDongId, AddMemberRequest request)
    {
        var hoiDongExists = await _db.HoiDong.AnyAsync(h => h.Id == hoiDongId && !h.IsDeleted);
        if (!hoiDongExists)
            return (false, null, null);

        var caNhanExists = await _db.CaNhan.AnyAsync(c => c.Id == request.CaNhanId);
        if (!caNhanExists)
            return (false, "Cá nhân không tồn tại", null);

        var vaiTroExists = await _db.VaiTroHoiDong.AnyAsync(v => v.Id == request.VaiTroId);
        if (!vaiTroExists)
            return (false, "Vai trò không tồn tại", null);

        var member = new HoiDongThanhVien
        {
            HoiDongId = hoiDongId,
            CaNhanId = request.CaNhanId,
            VaiTroId = request.VaiTroId,
            VangMat = false
        };

        _db.HoiDongThanhVien.Add(member);
        await _db.SaveChangesAsync();

        return (true, null, member.Id);
    }

    public async Task<bool> RemoveMemberAsync(long hoiDongId, long memberId)
    {
        var member = await _db.HoiDongThanhVien
            .FirstOrDefaultAsync(m => m.Id == memberId && m.HoiDongId == hoiDongId);

        if (member == null)
            return false;

        _db.HoiDongThanhVien.Remove(member);
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<string?> ConcludeAsync(long id, ConcludeHoiDongRequest request)
    {
        var hd = await _db.HoiDong.FirstOrDefaultAsync(h => h.Id == id && !h.IsDeleted);
        if (hd == null)
            return null;

        hd.TrangThai = "DA_HOP";
        hd.KetLuan = request.KetLuan;

        await _db.SaveChangesAsync();
        return hd.TrangThai;
    }

    private static HoiDongDetailDto MapToDetailDto(HoiDong hd) => new()
    {
        Id = hd.Id,
        LoaiHoiDongId = hd.LoaiHoiDongId,
        NhiemVuId = hd.NhiemVuId,
        ChuyenNganh = hd.ChuyenNganh,
        Nam = hd.Nam,
        TrangThai = hd.TrangThai,
        KetLuan = hd.KetLuan,
        ThanhVien = hd.ThanhVien.Select(tv => new HoiDongThanhVienDto
        {
            Id = tv.Id,
            CaNhanId = tv.CaNhanId,
            VaiTroId = tv.VaiTroId,
            VangMat = tv.VangMat,
            LyDoVangMat = tv.LyDoVangMat,
            CaNhanHoTen = tv.CaNhan?.HoTen,
            VaiTroTen = tv.VaiTro?.Ten
        }).ToList(),
        CreatedAt = hd.CreatedAt,
        UpdatedAt = hd.UpdatedAt
    };
}
