using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/dang-uy")]
[Authorize]
public class DangUyController : ControllerBase
{
    private readonly IPartyCellService _service;

    public DangUyController(IPartyCellService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetDangUyAsync());

    [HttpPost]
    [Authorize(Roles = "ADMIN")]
    public async Task<IActionResult> Create([FromBody] DangUyCreateRequest request) => Ok(await _service.CreateDangUyAsync(request));
}
