using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CaNhanController : ControllerBase
{
    private readonly ICaNhanService _caNhanService;

    public CaNhanController(ICaNhanService caNhanService)
    {
        _caNhanService = caNhanService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? hoTen)
    {
        return Ok(await _caNhanService.GetAllAsync(hoTen));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var dto = await _caNhanService.GetByIdAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }
}
