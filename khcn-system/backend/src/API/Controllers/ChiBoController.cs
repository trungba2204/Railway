using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/chi-bo")]
[Authorize]
public class ChiBoController : ControllerBase
{
    private readonly IPartyCellService _service;

    public ChiBoController(IPartyCellService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] long? dangUyId) => Ok(await _service.GetChiBoAsync(dangUyId));

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _service.GetChiBoByIdAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Create([FromBody] ChiBoCreateRequest request) => Ok(await _service.CreateChiBoAsync(request));

    [HttpPost("{id:long}/thanh-vien")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> AddMember(long id, [FromBody] ChiBoAddMemberRequest request)
    {
        var (success, error) = await _service.AddMemberAsync(id, request);
        if (!success)
            return Conflict(new { message = error });

        return Ok(new { success = true });
    }

    [HttpDelete("{id:long}/thanh-vien/{userId:long}")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> RemoveMember(long id, long userId)
    {
        var removed = await _service.RemoveMemberAsync(id, userId);
        return removed ? NoContent() : NotFound();
    }
}
