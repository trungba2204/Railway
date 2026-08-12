using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/audit-log")]
[Authorize]
public class AuditLogController : ControllerBase
{
    private readonly IAuditLogService _auditLogService;

    public AuditLogController(IAuditLogService auditLogService)
    {
        _auditLogService = auditLogService;
    }

    [HttpGet]
    public async Task<IActionResult> GetByEntity([FromQuery] string entityType, [FromQuery] long entityId)
    {
        return Ok(await _auditLogService.GetByEntityAsync(entityType, entityId));
    }
}
