using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.Common;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/bai-viet")]
[Authorize]
public class BaiVietController : ControllerBase
{
    private readonly IBaiVietService _baiVietService;
    private readonly ICurrentUserService _currentUserService;

    public BaiVietController(IBaiVietService baiVietService, ICurrentUserService currentUserService)
    {
        _baiVietService = baiVietService;
        _currentUserService = currentUserService;
    }

    private bool CanSeeUnpublished => User.IsInRole("STAFF") || User.IsInRole("REVIEWER") || User.IsInRole("MANAGER") || User.IsInRole("ADMIN");

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] long? danhMucId, [FromQuery] string? status)
    {
        var items = await _baiVietService.GetAllAsync(danhMucId, status, CanSeeUnpublished, _currentUserService.UserId);
        return Ok(items);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _baiVietService.GetByIdAsync(id, CanSeeUnpublished, _currentUserService.UserId);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpGet("danh-muc")]
    public async Task<IActionResult> GetCategories() => Ok(await _baiVietService.GetCategoriesAsync());

    [HttpPost]
    [Authorize(Roles = "STAFF,MANAGER,ADMIN")]
    public async Task<IActionResult> Create([FromBody] BaiVietCreateRequest request)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var dto = await _baiVietService.CreateAsync(request, userId.Value);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPut("{id:long}")]
    [Authorize(Roles = "STAFF,MANAGER,ADMIN")]
    public async Task<IActionResult> Update(long id, [FromBody] BaiVietCreateRequest request)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var updated = await _baiVietService.UpdateAsync(id, request, userId.Value);
        return updated ? Ok(new { success = true }) : NotFound();
    }

    [HttpPost("{id:long}/submit")]
    [Authorize(Roles = "STAFF,MANAGER,ADMIN")]
    public async Task<IActionResult> Submit(long id)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var (success, error, trangThai) = await _baiVietService.SubmitAsync(id, userId.Value);
        if (!success)
            return error == null ? NotFound() : Conflict(new { message = error });

        return Ok(new { trangThai });
    }

    [HttpPost("{id:long}/approve")]
    [Authorize(Roles = "REVIEWER,MANAGER,ADMIN")]
    public async Task<IActionResult> Approve(long id)
    {
        var (success, error, trangThai) = await _baiVietService.ApproveAsync(id);
        if (!success)
            return error == null ? NotFound() : Conflict(new { message = error });

        return Ok(new { trangThai });
    }

    [HttpPost("{id:long}/reject")]
    [Authorize(Roles = "REVIEWER,MANAGER,ADMIN")]
    public async Task<IActionResult> Reject(long id, [FromBody] BaiVietRejectRequest request)
    {
        var (success, error, trangThai) = await _baiVietService.RejectAsync(id, request.LyDo);
        if (!success)
            return error == null ? NotFound() : Conflict(new { message = error });

        return Ok(new { trangThai });
    }
}
