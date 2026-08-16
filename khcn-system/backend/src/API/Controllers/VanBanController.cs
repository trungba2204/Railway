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
    private readonly IFileAttachmentService _fileAttachmentService;
    private readonly IConfiguration _config;
    private readonly IWebHostEnvironment _env;

    public VanBanController(
        IVanBanService vanBanService,
        ICurrentUserService currentUserService,
        IFileAttachmentService fileAttachmentService,
        IConfiguration config,
        IWebHostEnvironment env)
    {
        _vanBanService = vanBanService;
        _currentUserService = currentUserService;
        _fileAttachmentService = fileAttachmentService;
        _config = config;
        _env = env;
    }

    private bool IncludeUnpublished => User.Identity?.IsAuthenticated == true;

    private string GetStorageRoot()
    {
        var relativePath = _config["Storage:Path"] ?? "Storage/Uploads";
        return Path.Combine(_env.ContentRootPath, relativePath);
    }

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

    [HttpGet("{id:long}/dinh-kem")]
    [AllowAnonymous]
    public async Task<IActionResult> GetAttachments(long id)
    {
        var doc = await _vanBanService.GetByIdAsync(id, includeUnpublished: false);
        if (doc == null) return NotFound();

        return Ok(await _fileAttachmentService.GetByEntityAsync("VanBan", id));
    }

    [HttpGet("{id:long}/dinh-kem/{fileId:long}/download")]
    [AllowAnonymous]
    public async Task<IActionResult> DownloadAttachment(long id, long fileId)
    {
        var doc = await _vanBanService.GetByIdAsync(id, includeUnpublished: false);
        if (doc == null) return NotFound();

        var attachments = await _fileAttachmentService.GetByEntityAsync("VanBan", id);
        if (!attachments.Any(a => a.Id == fileId))
            return NotFound();

        var info = await _fileAttachmentService.GetDownloadInfoAsync(fileId, GetStorageRoot());
        if (info == null)
            return NotFound();

        var stream = new FileStream(info.FullPath, FileMode.Open, FileAccess.Read);
        return File(stream, info.ContentType, info.FileName);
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
