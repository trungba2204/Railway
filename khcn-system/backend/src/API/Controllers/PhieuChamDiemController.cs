using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PhieuChamDiemController : ControllerBase
{
    private readonly IPhieuChamDiemService _phieuChamDiemService;

    public PhieuChamDiemController(IPhieuChamDiemService phieuChamDiemService)
    {
        _phieuChamDiemService = phieuChamDiemService;
    }

    [HttpGet("hoi-dong/{hoiDongId:long}")]
    public async Task<IActionResult> GetByHoiDong(long hoiDongId)
    {
        return Ok(await _phieuChamDiemService.GetByHoiDongAsync(hoiDongId));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _phieuChamDiemService.GetByIdAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreatePhieuChamDiemRequest request)
    {
        var (success, error, dto) = await _phieuChamDiemService.CreateAsync(request);
        if (!success)
            return BadRequest(error);

        return CreatedAtAction(nameof(GetById), new { id = dto!.Id }, new { id = dto.Id });
    }

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] UpdatePhieuChamDiemRequest request)
    {
        var updated = await _phieuChamDiemService.UpdateAsync(id, request);
        return updated ? Ok(new { success = true }) : NotFound();
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var deleted = await _phieuChamDiemService.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }
}
