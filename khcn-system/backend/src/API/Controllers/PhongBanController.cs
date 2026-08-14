using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.DTOs;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/phong-ban")]
[Authorize]
public class PhongBanController : ControllerBase
{
    private readonly IPhongBanService _service;

    public PhongBanController(IPhongBanService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

    [HttpPost]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Create([FromBody] PhongBanCreateRequest request) => Ok(await _service.CreateAsync(request));

    [HttpPut("{id:long}")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Update(long id, [FromBody] PhongBanCreateRequest request)
    {
        var updated = await _service.UpdateAsync(id, request);
        return updated ? Ok(new { success = true }) : NotFound();
    }

    [HttpDelete("{id:long}")]
    [Authorize(Roles = "ADMIN,MANAGER")]
    public async Task<IActionResult> Delete(long id)
    {
        var (success, error) = await _service.DeleteAsync(id);
        if (!success)
            return error == null ? NotFound() : Conflict(new { message = error });

        return NoContent();
    }
}
