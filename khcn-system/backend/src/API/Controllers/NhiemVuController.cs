using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/nhiem-vu")]
[Authorize]
public class NhiemVuController : ControllerBase
{
    private readonly INhiemVuService _nhiemVuService;

    public NhiemVuController(INhiemVuService nhiemVuService)
    {
        _nhiemVuService = nhiemVuService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] short? year, [FromQuery] string? status)
    {
        var items = await _nhiemVuService.GetAllAsync(year, status);
        return Ok(items);
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _nhiemVuService.GetByIdAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] NhiemVuCreateRequest request)
    {
        var dto = await _nhiemVuService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, new { id = dto.Id });
    }

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] NhiemVuUpdateRequest request)
    {
        var updated = await _nhiemVuService.UpdateAsync(id, request);
        return updated ? NoContent() : NotFound();
    }

    [HttpPost("{id:long}/change-status")]
    public async Task<IActionResult> ChangeStatus(long id, [FromBody] ChangeStatusRequest request)
    {
        var newStatus = await _nhiemVuService.ChangeStatusAsync(id, request);
        return newStatus == null ? NotFound() : Ok(new { trangThai = newStatus });
    }
}
