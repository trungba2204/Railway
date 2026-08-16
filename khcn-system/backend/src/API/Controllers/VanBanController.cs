using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.Common;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/van-ban")]
public class VanBanController : ControllerBase
{
    private readonly IVanBanService _vanBanService;
    private readonly ICurrentUserService _currentUserService;

    public VanBanController(IVanBanService vanBanService, ICurrentUserService currentUserService)
    {
        _vanBanService = vanBanService;
        _currentUserService = currentUserService;
    }

    private bool IncludeUnpublished => User.Identity?.IsAuthenticated == true;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] short? nam, [FromQuery] string? status)
    {
        return Ok(await _vanBanService.GetAllAsync(nam, status, IncludeUnpublished));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _vanBanService.GetByIdAsync(id, IncludeUnpublished);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    [Authorize(Roles = "STAFF,MANAGER,ADMIN")]
    public async Task<IActionResult> Create([FromBody] VanBanCreateRequest request)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var dto = await _vanBanService.CreateAsync(request, userId.Value);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPut("{id:long}")]
    [Authorize(Roles = "STAFF,MANAGER,ADMIN")]
    public async Task<IActionResult> Update(long id, [FromBody] VanBanCreateRequest request)
    {
        var updated = await _vanBanService.UpdateAsync(id, request);
        return updated ? Ok(new { success = true }) : NotFound();
    }

    [HttpPost("{id:long}/submit")]
    [Authorize(Roles = "STAFF,MANAGER,ADMIN")]
    public async Task<IActionResult> Submit(long id)
    {
        var (success, error, trangThai) = await _vanBanService.SubmitAsync(id);
        if (!success)
            return error == null ? NotFound() : Conflict(new { message = error });

        return Ok(new { trangThai });
    }

    [HttpPost("{id:long}/approve")]
    [Authorize(Roles = "REVIEWER,MANAGER,ADMIN")]
    public async Task<IActionResult> Approve(long id)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var (success, error, trangThai) = await _vanBanService.ApproveAsync(id, userId.Value);
        if (!success)
            return error == null ? NotFound() : Conflict(new { message = error });

        return Ok(new { trangThai });
    }

    [HttpPost("{id:long}/reject")]
    [Authorize(Roles = "REVIEWER,MANAGER,ADMIN")]
    public async Task<IActionResult> Reject(long id, [FromBody] VanBanRejectRequest request)
    {
        var (success, error, trangThai) = await _vanBanService.RejectAsync(id, request.LyDo);
        if (!success)
            return error == null ? NotFound() : Conflict(new { message = error });

        return Ok(new { trangThai });
    }
}
