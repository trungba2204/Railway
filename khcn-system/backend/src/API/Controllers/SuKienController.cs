using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.Common;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/su-kien")]
[Authorize]
public class SuKienController : ControllerBase
{
    private readonly ISuKienService _suKienService;
    private readonly ICurrentUserService _currentUserService;

    public SuKienController(ISuKienService suKienService, ICurrentUserService currentUserService)
    {
        _suKienService = suKienService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<IActionResult> GetEvents([FromQuery] DateTime from, [FromQuery] DateTime to, [FromQuery] long? phongBanId)
    {
        return Ok(await _suKienService.GetEventsAsync(from, to, phongBanId));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _suKienService.GetByIdAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    [Authorize(Roles = "MANAGER,ADMIN")]
    public async Task<IActionResult> Create([FromBody] SuKienCreateRequest request)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var (success, error, dto) = await _suKienService.CreateAsync(request, userId.Value);
        if (!success) return BadRequest(new { message = error });

        return CreatedAtAction(nameof(GetById), new { id = dto!.Id }, dto);
    }

    [HttpPut("{id:long}")]
    [Authorize(Roles = "MANAGER,ADMIN")]
    public async Task<IActionResult> Update(long id, [FromBody] SuKienCreateRequest request)
    {
        var (success, error) = await _suKienService.UpdateAsync(id, request);
        if (!success)
            return error == null ? NotFound() : BadRequest(new { message = error });

        return Ok(new { success = true });
    }

    [HttpDelete("{id:long}")]
    [Authorize(Roles = "MANAGER,ADMIN")]
    public async Task<IActionResult> Delete(long id)
    {
        var deleted = await _suKienService.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }
}
