using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.Common;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/cau-hoi-chinh-sach")]
public class CauHoiChinhSachController : ControllerBase
{
    private readonly ICauHoiChinhSachService _service;
    private readonly ICurrentUserService _currentUserService;

    public CauHoiChinhSachController(ICauHoiChinhSachService service, ICurrentUserService currentUserService)
    {
        _service = service;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status) => Ok(await _service.GetAllAsync(status));

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _service.GetByIdAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create([FromBody] CauHoiCreateRequest request)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var dto = await _service.CreateAsync(request, userId.Value);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPost("{id:long}/cau-tra-loi")]
    [Authorize(Roles = "STAFF,REVIEWER,MANAGER,ADMIN")]
    public async Task<IActionResult> AddAnswer(long id, [FromBody] CauTraLoiCreateRequest request)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var (success, error, dto) = await _service.AddAnswerAsync(id, request, userId.Value);
        if (!success)
            return error == null ? NotFound() : Conflict(new { message = error });

        return Ok(dto);
    }

    [HttpDelete("{id:long}")]
    [Authorize]
    public async Task<IActionResult> Delete(long id)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        var isAdmin = User.IsInRole("ADMIN");
        var (success, forbidden) = await _service.DeleteAsync(id, userId.Value, isAdmin);

        if (!success)
            return forbidden ? Forbid() : NotFound();

        return NoContent();
    }
}
