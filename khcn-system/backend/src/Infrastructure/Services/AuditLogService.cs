using Microsoft.EntityFrameworkCore;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;
using KHCN.Infrastructure.Data;

namespace KHCN.Infrastructure.Services;

public class AuditLogService : IAuditLogService
{
    private readonly KhcnDbContext _db;

    public AuditLogService(KhcnDbContext db)
    {
        _db = db;
    }

    public async Task<List<AuditLogEntryDto>> GetByEntityAsync(string entityType, long entityId)
    {
        return await _db.AuditLog
            .AsNoTracking()
            .Where(a => a.EntityType == entityType && a.EntityId == entityId)
            .OrderByDescending(a => a.ThucHienLuc)
            .Select(a => new AuditLogEntryDto
            {
                Id = a.Id,
                HanhDong = a.HanhDong,
                GiaTriCu = a.GiaTriCu,
                GiaTriMoi = a.GiaTriMoi,
                ThucHienBoi = a.ThucHienBoi,
                DiaChiIp = a.DiaChiIp,
                ThucHienLuc = a.ThucHienLuc
            })
            .ToListAsync();
    }
}
