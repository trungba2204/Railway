using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class VanBanService : IVanBanService
{
    private readonly KhcnDbContext _db;

    public VanBanService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<List<VanBanListDto>> GetAllAsync(short? nam, string? status, bool includeUnpublished)
    {
        var query = _db.VanBan.AsNoTracking().Where(v => !v.IsDeleted);

        if (!includeUnpublished)
            query = query.Where(v => v.TrangThai == "DA_DUYET");

        if (nam.HasValue)
            query = query.Where(v => v.Nam == nam);

        if (!string.IsNullOrEmpty(status))
            query = query.Where(v => v.TrangThai == status);

        return await query
            .OrderByDescending(v => v.NgayBanHanh)
            .Select(v => new VanBanListDto
            {
                Id = v.Id,
                Nam = v.Nam,
                SoHieuVanBan = v.SoHieuVanBan,
                TrichYeuVanBan = v.TrichYeuVanBan,
                NguoiKy = v.NguoiKy,
                NgayBanHanh = v.NgayBanHanh,
                TrangThai = v.TrangThai,
            })
            .ToListAsync();
    }

    public async Task<VanBanDto?> GetByIdAsync(long id, bool includeUnpublished)
    {
        var v = await _db.VanBan.AsNoTracking()
            .Include(x => x.NguoiDuyet)
            .FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);

        if (v == null) return null;
        if (!includeUnpublished && v.TrangThai != "DA_DUYET") return null;

        return new VanBanDto
        {
            Id = v.Id,
            Nam = v.Nam,
            SoHieuVanBan = v.SoHieuVanBan,
            TrichYeuVanBan = v.TrichYeuVanBan,
            NguoiKy = v.NguoiKy,
            NgayBanHanh = v.NgayBanHanh,
            TrangThai = v.TrangThai,
            NguoiDuyetHoTen = v.NguoiDuyet?.HoTen,
            NgayDuyet = v.NgayDuyet,
            LyDoTuChoi = v.LyDoTuChoi,
            CreatedAt = v.CreatedAt,
            UpdatedAt = v.UpdatedAt,
        };
    }

    public async Task<VanBanDto> CreateAsync(VanBanCreateRequest request, long currentUserId)
    {
        var v = new VanBan
        {
            Nam = request.Nam,
            SoHieuVanBan = request.SoHieuVanBan,
            TrichYeuVanBan = request.TrichYeuVanBan,
            NguoiKy = request.NguoiKy,
            NgayBanHanh = request.NgayBanHanh,
            TrangThai = "NHAP",
        };

        _db.VanBan.Add(v);
        await _db.SaveChangesAsync();

        return (await GetByIdAsync(v.Id, includeUnpublished: true))!;
    }

    public async Task<bool> UpdateAsync(long id, VanBanCreateRequest request)
    {
        var v = await _db.VanBan.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
        if (v == null) return false;
        if (v.TrangThai is not ("NHAP" or "TU_CHOI")) return false;

        v.Nam = request.Nam;
        v.SoHieuVanBan = request.SoHieuVanBan;
        v.TrichYeuVanBan = request.TrichYeuVanBan;
        v.NguoiKy = request.NguoiKy;
        v.NgayBanHanh = request.NgayBanHanh;

        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<(bool Success, string? Error, string? TrangThai)> SubmitAsync(long id)
    {
        var v = await _db.VanBan.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
        if (v == null) return (false, null, null);

        if (v.TrangThai is not ("NHAP" or "TU_CHOI"))
            return (false, "Chỉ có thể gửi duyệt từ trạng thái Nháp hoặc Bị từ chối.", null);

        v.TrangThai = "CHO_DUYET";
        await _db.SaveChangesAsync();
        return (true, null, v.TrangThai);
    }

    public async Task<(bool Success, string? Error, string? TrangThai)> ApproveAsync(long id, long approverId)
    {
        var v = await _db.VanBan.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
        if (v == null) return (false, null, null);

        if (v.TrangThai != "CHO_DUYET")
            return (false, "Chỉ có thể duyệt văn bản đang chờ duyệt.", null);

        v.TrangThai = "DA_DUYET";
        v.NguoiDuyetId = approverId;
        v.NgayDuyet = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return (true, null, v.TrangThai);
    }

    public async Task<(bool Success, string? Error, string? TrangThai)> RejectAsync(long id, string lyDo)
    {
        var v = await _db.VanBan.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
        if (v == null) return (false, null, null);

        if (v.TrangThai != "CHO_DUYET")
            return (false, "Chỉ có thể từ chối văn bản đang chờ duyệt.", null);

        v.TrangThai = "TU_CHOI";
        v.LyDoTuChoi = lyDo;
        await _db.SaveChangesAsync();
        return (true, null, v.TrangThai);
    }
}
