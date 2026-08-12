using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BaoCaoController : ControllerBase
{
    private readonly IBaoCaoService _baoCaoService;

    public BaoCaoController(IBaoCaoService baoCaoService)
    {
        _baoCaoService = baoCaoService;
    }

    [HttpGet("nhiem-vu/{nhiemVuId:long}")]
    public async Task<IActionResult> GetByNhiemVu(long nhiemVuId)
    {
        return Ok(await _baoCaoService.GetByNhiemVuAsync(nhiemVuId));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _baoCaoService.GetByIdAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBaoCaoRequest request)
    {
        var (success, error, dto) = await _baoCaoService.CreateAsync(request);
        if (!success)
            return BadRequest(error);

        return CreatedAtAction(nameof(GetById), new { id = dto!.Id }, new { id = dto.Id });
    }

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] UpdateBaoCaoRequest request)
    {
        var updated = await _baoCaoService.UpdateAsync(id, request);
        return updated ? Ok(new { success = true }) : NotFound();
    }

    [HttpPut("{id:long}/submit")]
    public async Task<IActionResult> Submit(long id)
    {
        var (success, error, trangThai) = await _baoCaoService.SubmitAsync(id);
        if (!success)
            return error == null ? NotFound() : BadRequest(error);

        return Ok(new { trangThai });
    }

    [HttpPut("{id:long}/approve")]
    public async Task<IActionResult> Approve(long id)
    {
        var trangThai = await _baoCaoService.ApproveAsync(id);
        return trangThai == null ? NotFound() : Ok(new { trangThai });
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var deleted = await _baoCaoService.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }
}
