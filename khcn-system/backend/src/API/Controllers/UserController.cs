using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/users")]
[Authorize(Roles = "ADMIN")]
public class UserController : ControllerBase
{
    private readonly IUserManagementService _service;

    public UserController(IUserManagementService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] long? phongBanId, [FromQuery] string? q)
    {
        return Ok(await _service.GetAllAsync(phongBanId, q));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _service.GetByIdAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] UserCreateRequest request)
    {
        var (success, error, dto) = await _service.CreateAsync(request);
        if (!success)
            return Conflict(new { message = error });

        return CreatedAtAction(nameof(GetById), new { id = dto!.Id }, dto);
    }

    [HttpPut("{id:long}/roles")]
    public async Task<IActionResult> UpdateRoles(long id, [FromBody] UserUpdateRolesRequest request)
    {
        var updated = await _service.UpdateRolesAsync(id, request.RoleIds);
        return updated ? Ok(new { success = true }) : NotFound();
    }

    [HttpPost("{id:long}/lock")]
    public async Task<IActionResult> Lock(long id)
    {
        var updated = await _service.SetActiveAsync(id, isActive: false);
        return updated ? Ok(new { success = true }) : NotFound();
    }

    [HttpPost("{id:long}/unlock")]
    public async Task<IActionResult> Unlock(long id)
    {
        var updated = await _service.SetActiveAsync(id, isActive: true);
        return updated ? Ok(new { success = true }) : NotFound();
    }
}
