using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class BaiVietService : IBaiVietService
{
    private readonly KhcnDbContext _db;

    public BaiVietService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<List<BaiVietListDto>> GetAllAsync(long? danhMucId, string? status, bool includeUnpublished, long? currentUserId)
    {
        var query = _db.BaiViet.AsNoTracking().Where(b => !b.IsDeleted);

        if (danhMucId.HasValue)
            query = query.Where(b => b.DanhMucId == danhMucId);

        if (!includeUnpublished)
        {
            query = query.Where(b => b.TrangThai == "DA_DANG");
        }
        else if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(b => b.TrangThai == status);
        }

        return await query
            .OrderByDescending(b => b.NgayDang ?? b.CreatedAt)
            .Select(b => new BaiVietListDto
            {
                Id = b.Id,
                TieuDe = b.TieuDe,
                TomTat = b.TomTat,
                DanhMucTen = b.DanhMuc!.Ten,
                TrangThai = b.TrangThai,
                NgayDang = b.NgayDang,
            })
            .ToListAsync();
    }

    public async Task<BaiVietDto?> GetByIdAsync(long id, bool includeUnpublished, long? currentUserId)
    {
        var baiViet = await _db.BaiViet.AsNoTracking()
            .Include(b => b.DanhMuc)
            .Include(b => b.TacGia)
            .FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted);

        if (baiViet == null) return null;

        var canView = baiViet.TrangThai == "DA_DANG" || includeUnpublished || baiViet.TacGiaId == currentUserId;
        if (!canView) return null;

        return new BaiVietDto
        {
            Id = baiViet.Id,
            TieuDe = baiViet.TieuDe,
            TomTat = baiViet.TomTat,
            NoiDung = baiViet.NoiDung,
            DanhMucId = baiViet.DanhMucId,
            DanhMucTen = baiViet.DanhMuc?.Ten,
            TacGiaId = baiViet.TacGiaId,
            TacGiaHoTen = baiViet.TacGia?.HoTen,
            TrangThai = baiViet.TrangThai,
            NgayDang = baiViet.NgayDang,
            LyDoTuChoi = baiViet.LyDoTuChoi,
            CreatedAt = baiViet.CreatedAt,
            UpdatedAt = baiViet.UpdatedAt,
        };
    }

    public async Task<BaiVietDto> CreateAsync(BaiVietCreateRequest request, long tacGiaId)
    {
        var baiViet = new BaiViet
        {
            TieuDe = request.TieuDe,
            DanhMucId = request.DanhMucId,
            TomTat = request.TomTat,
            NoiDung = request.NoiDung,
            TacGiaId = tacGiaId,
            TrangThai = "NHAP",
        };

        _db.BaiViet.Add(baiViet);
        await _db.SaveChangesAsync();

        return (await GetByIdAsync(baiViet.Id, includeUnpublished: true, currentUserId: tacGiaId))!;
    }

    public async Task<bool> UpdateAsync(long id, BaiVietCreateRequest request, long currentUserId)
    {
        var baiViet = await _db.BaiViet.FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted);
        if (baiViet == null) return false;
        if (baiViet.TrangThai is not ("NHAP" or "TU_CHOI")) return false;

        baiViet.TieuDe = request.TieuDe;
        baiViet.DanhMucId = request.DanhMucId;
        baiViet.TomTat = request.TomTat;
        baiViet.NoiDung = request.NoiDung;

        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<(bool Success, string? Error, string? TrangThai)> SubmitAsync(long id, long currentUserId)
    {
        var baiViet = await _db.BaiViet.FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted);
        if (baiViet == null) return (false, null, null);

        if (baiViet.TrangThai is not ("NHAP" or "TU_CHOI"))
            return (false, "Chỉ có thể gửi duyệt từ trạng thái Nháp hoặc Bị từ chối.", null);

        baiViet.TrangThai = "CHO_DUYET";
        await _db.SaveChangesAsync();
        return (true, null, baiViet.TrangThai);
    }

    public async Task<(bool Success, string? Error, string? TrangThai)> ApproveAsync(long id)
    {
        var baiViet = await _db.BaiViet.FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted);
        if (baiViet == null) return (false, null, null);

        if (baiViet.TrangThai != "CHO_DUYET")
            return (false, "Chỉ có thể duyệt bài viết đang chờ duyệt.", null);

        baiViet.TrangThai = "DA_DANG";
        baiViet.NgayDang = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return (true, null, baiViet.TrangThai);
    }

    public async Task<(bool Success, string? Error, string? TrangThai)> RejectAsync(long id, string lyDo)
    {
        var baiViet = await _db.BaiViet.FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted);
        if (baiViet == null) return (false, null, null);

        if (baiViet.TrangThai != "CHO_DUYET")
            return (false, "Chỉ có thể từ chối bài viết đang chờ duyệt.", null);

        baiViet.TrangThai = "TU_CHOI";
        baiViet.LyDoTuChoi = lyDo;
        await _db.SaveChangesAsync();
        return (true, null, baiViet.TrangThai);
    }

    public async Task<List<DanhMucBaiVietDto>> GetCategoriesAsync()
    {
        return await _db.DanhMucBaiViet.AsNoTracking()
            .Where(d => !d.IsDeleted)
            .OrderBy(d => d.Ten)
            .Select(d => new DanhMucBaiVietDto { Id = d.Id, Ten = d.Ten, Slug = d.Slug })
            .ToListAsync();
    }
}
