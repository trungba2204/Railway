using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class SearchService : ISearchService
{
    private const int TopN = 5;
    private readonly KhcnDbContext _db;

    public SearchService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<GlobalSearchResultDto> SearchAsync(string q, bool canSeeUnpublishedNews)
    {
        var newsQuery = _db.BaiViet.AsNoTracking()
            .Include(b => b.DanhMuc)
            .Where(b => !b.IsDeleted && (b.TieuDe.ToLower().Contains(q.ToLower()) || b.TomTat.ToLower().Contains(q.ToLower())));
        if (!canSeeUnpublishedNews)
            newsQuery = newsQuery.Where(b => b.TrangThai == "DA_DANG");

        var newsTotal = await newsQuery.CountAsync();
        var newsItems = await newsQuery.OrderByDescending(b => b.CreatedAt).Take(TopN)
            .Select(b => new BaiVietListDto
            {
                Id = b.Id,
                TieuDe = b.TieuDe,
                TomTat = b.TomTat,
                DanhMucTen = b.DanhMuc!.Ten,
                TrangThai = b.TrangThai,
                NgayDang = b.NgayDang,
            }).ToListAsync();

        var docQuery = _db.VanBan.AsNoTracking()
            .Where(v => !v.IsDeleted && (v.TrichYeuVanBan.ToLower().Contains(q.ToLower()) || v.SoHieuVanBan.ToLower().Contains(q.ToLower())));
        var docTotal = await docQuery.CountAsync();
        var docItems = await docQuery.OrderByDescending(v => v.NgayBanHanh).Take(TopN)
            .Select(v => new VanBanListDto
            {
                Id = v.Id,
                Nam = v.Nam,
                SoHieuVanBan = v.SoHieuVanBan,
                TrichYeuVanBan = v.TrichYeuVanBan,
                NguoiKy = v.NguoiKy,
                NgayBanHanh = v.NgayBanHanh,
                TrangThai = v.TrangThai,
            }).ToListAsync();

        var taskQuery = _db.NhiemVuKhcn.AsNoTracking()
            .Where(n => !n.IsDeleted && n.TenNhiemVu.ToLower().Contains(q.ToLower()));
        var taskTotal = await taskQuery.CountAsync();
        var taskItems = await taskQuery.OrderByDescending(n => n.NamKeHoach).Take(TopN)
            .Select(n => new NhiemVuListDto
            {
                Id = n.Id,
                MaNhiemVu = n.MaNhiemVu,
                TenNhiemVu = n.TenNhiemVu,
                NamKeHoach = n.NamKeHoach,
                TrangThai = n.TrangThai,
                DonViChuTriId = n.DonViChuTriId,
                ChuNhiemId = n.ChuNhiemId,
            }).ToListAsync();

        var policyQuery = _db.CauHoiChinhSach.AsNoTracking()
            .Include(c => c.NguoiHoi)
            .Include(c => c.CauTraLoi)
            .Where(c => !c.IsDeleted && (c.TieuDe.ToLower().Contains(q.ToLower()) || c.NoiDung.ToLower().Contains(q.ToLower())));
        var policyTotal = await policyQuery.CountAsync();
        var policyItems = await policyQuery.OrderByDescending(c => c.CreatedAt).Take(TopN)
            .Select(c => new CauHoiListDto
            {
                Id = c.Id,
                TieuDe = c.TieuDe,
                TrangThai = c.TrangThai,
                NguoiHoiHoTen = c.NguoiHoi!.HoTen,
                CreatedAt = c.CreatedAt,
                SoCauTraLoi = c.CauTraLoi.Count(a => !a.IsDeleted),
            }).ToListAsync();

        return new GlobalSearchResultDto
        {
            News = new SearchResultDto { Items = newsItems, TotalCount = newsTotal },
            Documents = new VanBanSearchResultDto { Items = docItems, TotalCount = docTotal },
            Tasks = new NhiemVuSearchResultDto { Items = taskItems, TotalCount = taskTotal },
            PolicyQuestions = new CauHoiSearchResultDto { Items = policyItems, TotalCount = policyTotal },
        };
    }
}
