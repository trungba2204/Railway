using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class HoiDongController : ControllerBase
{
    private readonly IHoiDongService _hoiDongService;

    public HoiDongController(IHoiDongService hoiDongService)
    {
        _hoiDongService = hoiDongService;
    }

    [HttpGet("vai-tro")]
    public async Task<IActionResult> GetVaiTroList()
    {
        return Ok(await _hoiDongService.GetVaiTroListAsync());
    }

    [HttpGet("loai")]
    public async Task<IActionResult> GetLoaiList()
    {
        return Ok(await _hoiDongService.GetLoaiListAsync());
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] byte? loaiHoiDongId, [FromQuery] long? nhiemVuId)
    {
        return Ok(await _hoiDongService.GetAllAsync(loaiHoiDongId, nhiemVuId));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _hoiDongService.GetByIdAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateHoiDongRequest request)
    {
        var (success, error, dto) = await _hoiDongService.CreateAsync(request);
        if (!success)
            return BadRequest(error);

        return CreatedAtAction(nameof(GetById), new { id = dto!.Id }, new { id = dto.Id });
    }

    [HttpPost("{id:long}/add-member")]
    public async Task<IActionResult> AddMember(long id, [FromBody] AddMemberRequest request)
    {
        var (success, error, memberId) = await _hoiDongService.AddMemberAsync(id, request);
        if (!success)
            return error == null ? NotFound() : BadRequest(error);

        return Ok(new { id = memberId });
    }

    [HttpDelete("{id:long}/remove-member/{memberId:long}")]
    public async Task<IActionResult> RemoveMember(long id, long memberId)
    {
        var removed = await _hoiDongService.RemoveMemberAsync(id, memberId);
        return removed ? NoContent() : NotFound();
    }

    [HttpPut("{id:long}/conclude")]
    public async Task<IActionResult> Conclude(long id, [FromBody] ConcludeHoiDongRequest request)
    {
        var newStatus = await _hoiDongService.ConcludeAsync(id, request);
        return newStatus == null ? NotFound() : Ok(new { trangThai = newStatus });
    }
}
