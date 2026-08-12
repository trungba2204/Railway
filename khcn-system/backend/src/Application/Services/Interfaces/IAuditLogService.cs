using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface IAuditLogService
{
    Task<List<AuditLogEntryDto>> GetByEntityAsync(string entityType, long entityId);
}
