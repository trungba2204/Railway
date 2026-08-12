using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Domain.Entities;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class BaoCaoService : IBaoCaoService
{
    private readonly KhcnDbContext _db;

    public BaoCaoService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<List<BaoCaoListDto>> GetByNhiemVuAsync(long nhiemVuId)
    {
        return await _db.BaoCao
            .AsNoTracking()
            .Where(b => b.NhiemVuId == nhiemVuId && !b.IsDeleted)
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => new BaoCaoListDto
            {
                Id = b.Id,
                NhiemVuId = b.NhiemVuId,
                LoaiBaoCao = b.LoaiBaoCao,
                TrangThai = b.TrangThai,
                TieuDe = b.TieuDe,
                KyBaoCao = b.KyBaoCao,
                CreatedAt = b.CreatedAt,
                UpdatedAt = b.UpdatedAt
            })
            .ToListAsync();
    }

    public async Task<BaoCaoDetailDto?> GetByIdAsync(long id)
    {
        var baoCao = await _db.BaoCao.AsNoTracking().FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted);
        return baoCao == null ? null : MapToDetailDto(baoCao);
    }

    public async Task<(bool Success, string? Error, BaoCaoDetailDto? Dto)> CreateAsync(CreateBaoCaoRequest request)
    {
        var nhiemVuExists = await _db.NhiemVuKhcn.AnyAsync(n => n.Id == request.NhiemVuId);
        if (!nhiemVuExists)
            return (false, "Nhiệm vụ không tồn tại", null);

        var baoCao = new BaoCao
        {
            NhiemVuId = request.NhiemVuId,
            LoaiBaoCao = request.LoaiBaoCao ?? "BAO_CAO_THUONG_KY",
            TrangThai = "DU_THAO",
            TieuDe = request.TieuDe,
            NoiDung = request.NoiDung,
            KyBaoCao = request.KyBaoCao
        };

        _db.BaoCao.Add(baoCao);
        await _db.SaveChangesAsync();

        return (true, null, MapToDetailDto(baoCao));
    }

    public async Task<bool> UpdateAsync(long id, UpdateBaoCaoRequest request)
    {
        var baoCao = await _db.BaoCao.FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted);
        if (baoCao == null)
            return false;

        baoCao.TieuDe = request.TieuDe ?? baoCao.TieuDe;
        baoCao.NoiDung = request.NoiDung ?? baoCao.NoiDung;
        baoCao.KyBaoCao = request.KyBaoCao ?? baoCao.KyBaoCao;

        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<(bool Success, string? Error, string? TrangThai)> SubmitAsync(long id)
    {
        var baoCao = await _db.BaoCao.FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted);
        if (baoCao == null)
            return (false, null, null);

        if (baoCao.TrangThai != "DU_THAO")
            return (false, "Chỉ báo cáo ở trạng thái dự thảo mới có thể gửi", null);

        baoCao.TrangThai = "DA_GUI";
        await _db.SaveChangesAsync();

        return (true, null, baoCao.TrangThai);
    }

    public async Task<string?> ApproveAsync(long id)
    {
        var baoCao = await _db.BaoCao.FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted);
        if (baoCao == null)
            return null;

        baoCao.TrangThai = "DA_DUYET";
        await _db.SaveChangesAsync();

        return baoCao.TrangThai;
    }

    public async Task<bool> DeleteAsync(long id)
    {
        var baoCao = await _db.BaoCao.FirstOrDefaultAsync(b => b.Id == id && !b.IsDeleted);
        if (baoCao == null)
            return false;

        baoCao.IsDeleted = true;
        await _db.SaveChangesAsync();
        return true;
    }

    private static BaoCaoDetailDto MapToDetailDto(BaoCao b) => new()
    {
        Id = b.Id,
        NhiemVuId = b.NhiemVuId,
        LoaiBaoCao = b.LoaiBaoCao,
        TrangThai = b.TrangThai,
        TieuDe = b.TieuDe,
        NoiDung = b.NoiDung,
        KyBaoCao = b.KyBaoCao,
        CreatedAt = b.CreatedAt,
        UpdatedAt = b.UpdatedAt
    };
}
