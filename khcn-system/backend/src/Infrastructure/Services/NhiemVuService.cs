using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class NhiemVuService : INhiemVuService
{
    private readonly KhcnDbContext _db;

    public NhiemVuService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<List<NhiemVuListDto>> GetAllAsync(short? year, string? status, bool includeUnpublished)
    {
        var query = _db.NhiemVuKhcn.AsNoTracking().Where(n => !n.IsDeleted);

        if (!includeUnpublished)
            query = query.Where(n => n.TrangThai != "DE_XUAT");

        if (year.HasValue)
            query = query.Where(n => n.NamKeHoach == year);

        if (!string.IsNullOrEmpty(status))
            query = query.Where(n => n.TrangThai == status);

        return await query
            .OrderByDescending(n => n.NamKeHoach)
            .ThenByDescending(n => n.Id)
            .Select(n => new NhiemVuListDto
            {
                Id = n.Id,
                MaNhiemVu = n.MaNhiemVu,
                TenNhiemVu = n.TenNhiemVu,
                NamKeHoach = n.NamKeHoach,
                TrangThai = n.TrangThai,
                DonViChuTriId = n.DonViChuTriId,
                ChuNhiemId = n.ChuNhiemId,
                ChuNhiemHoTen = n.ChuNhiem != null ? n.ChuNhiem.HoTen : null,
                DonViChuTriTen = n.DonViChuTri != null ? n.DonViChuTri.TenToChuc : null,
                LinhVucTen = n.LinhVuc != null ? n.LinhVuc.Ten : null,
                NgayBatDau = n.NgayBatDau,
                NgayKetThuc = n.NgayKetThuc
            })
            .ToListAsync();
    }

    public async Task<NhiemVuDto?> GetByIdAsync(long id, bool includeUnpublished)
    {
        var nv = await _db.NhiemVuKhcn
            .AsNoTracking()
            .Include(n => n.HoiDong)
            .FirstOrDefaultAsync(n => n.Id == id && !n.IsDeleted);

        if (nv == null)
            return null;

        if (!includeUnpublished && nv.TrangThai == "DE_XUAT")
            return null;

        var dto = MapToDto(nv);
        if (!includeUnpublished)
            dto.TongKinhPhi = null;

        return dto;
    }

    public async Task<NhiemVuDto> CreateAsync(NhiemVuCreateRequest request)
    {
        var nv = new NhiemVuKhcn
        {
            MaNhiemVu = request.MaNhiemVu,
            TenNhiemVu = request.TenNhiemVu,
            LoaiNhiemVuId = request.LoaiNhiemVuId,
            LinhVucId = request.LinhVucId,
            NamKeHoach = request.NamKeHoach,
            MucTieu = request.MucTieu,
            NoiDungChinh = request.NoiDungChinh,
            ThoiGianThang = request.ThoiGianThang,
            TongKinhPhi = request.TongKinhPhi,
            TrangThai = "DE_XUAT"
        };

        _db.NhiemVuKhcn.Add(nv);
        await _db.SaveChangesAsync();

        return MapToDto(nv);
    }

    public async Task<bool> UpdateAsync(long id, NhiemVuUpdateRequest request)
    {
        var nv = await _db.NhiemVuKhcn.FirstOrDefaultAsync(n => n.Id == id && !n.IsDeleted);
        if (nv == null)
            return false;

        if (!string.IsNullOrEmpty(request.TenNhiemVu))
            nv.TenNhiemVu = request.TenNhiemVu;

        if (request.MucTieu != null)
            nv.MucTieu = request.MucTieu;

        if (request.NoiDungChinh != null)
            nv.NoiDungChinh = request.NoiDungChinh;

        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<string?> ChangeStatusAsync(long id, ChangeStatusRequest request)
    {
        var nv = await _db.NhiemVuKhcn.FirstOrDefaultAsync(n => n.Id == id && !n.IsDeleted);
        if (nv == null)
            return null;

        var oldStatus = nv.TrangThai;
        nv.TrangThai = request.NewStatus;

        var history = new NhiemVuLichSuTrangThai
        {
            NhiemVuId = nv.Id,
            TrangThaiCu = oldStatus,
            TrangThaiMoi = request.NewStatus,
            GhiChu = request.GhiChu,
            ThucHienLuc = DateTime.UtcNow
        };

        _db.NhiemVuLichSuTrangThai.Add(history);
        await _db.SaveChangesAsync();

        return nv.TrangThai;
    }

    private static NhiemVuDto MapToDto(NhiemVuKhcn nv) => new()
    {
        Id = nv.Id,
        MaNhiemVu = nv.MaNhiemVu,
        TenNhiemVu = nv.TenNhiemVu,
        LoaiNhiemVuId = nv.LoaiNhiemVuId,
        LinhVucId = nv.LinhVucId,
        NamKeHoach = nv.NamKeHoach,
        MucTieu = nv.MucTieu,
        NoiDungChinh = nv.NoiDungChinh,
        ThoiGianThang = nv.ThoiGianThang,
        TongKinhPhi = nv.TongKinhPhi,
        NgayBatDau = nv.NgayBatDau,
        NgayKetThuc = nv.NgayKetThuc,
        TrangThai = nv.TrangThai,
        XepLoaiNghiemThu = nv.XepLoaiNghiemThu,
        DonViChuTriId = nv.DonViChuTriId,
        ChuNhiemId = nv.ChuNhiemId,
        HoiDong = nv.HoiDong
            .Select(hd => new NhiemVuHoiDongSummaryDto { Id = hd.Id, TrangThai = hd.TrangThai })
            .ToList(),
        CreatedAt = nv.CreatedAt,
        UpdatedAt = nv.UpdatedAt
    };
}
