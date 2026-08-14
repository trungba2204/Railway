using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.Common;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/media")]
[Authorize]
public class MediaController : ControllerBase
{
    private const long MaxFileSize = 20 * 1024 * 1024;

    private readonly IMediaService _mediaService;
    private readonly ICurrentUserService _currentUserService;
    private readonly IConfiguration _config;
    private readonly IWebHostEnvironment _env;

    public MediaController(IMediaService mediaService, ICurrentUserService currentUserService, IConfiguration config, IWebHostEnvironment env)
    {
        _mediaService = mediaService;
        _currentUserService = currentUserService;
        _config = config;
        _env = env;
    }

    private string GetStorageRoot()
    {
        var relativePath = _config["Storage:Path"] ?? "Storage/Uploads";
        return Path.Combine(_env.ContentRootPath, relativePath);
    }

    [HttpGet("albums")]
    public async Task<IActionResult> GetAlbums() => Ok(await _mediaService.GetAlbumsAsync());

    [HttpGet("albums/{id:long}")]
    public async Task<IActionResult> GetAlbumById(long id)
    {
        var dto = await _mediaService.GetAlbumByIdAsync(id);
        return dto == null ? NotFound() : Ok(dto);
    }

    [HttpPost("albums")]
    [Authorize(Roles = "STAFF,MANAGER,ADMIN")]
    public async Task<IActionResult> CreateAlbum([FromBody] CreateAlbumRequest request) =>
        Ok(await _mediaService.CreateAlbumAsync(request.Ten, request.MoTa));

    [HttpPost("albums/{id:long}/items")]
    [Authorize(Roles = "STAFF,MANAGER,ADMIN")]
    [RequestSizeLimit(MaxFileSize)]
    public async Task<IActionResult> UploadItem(long id, [FromForm] IFormFile file, [FromForm] string? caption)
    {
        var userId = _currentUserService.UserId;
        if (userId == null) return Unauthorized();

        await using var stream = file.OpenReadStream();
        var (success, error, dto) = await _mediaService.UploadItemAsync(
            id, file.FileName, file.ContentType, file.Length, stream, caption, userId.Value, GetStorageRoot());

        return success ? Ok(dto) : BadRequest(new { message = error });
    }

    [HttpGet("items/{id:long}/file")]
    [AllowAnonymous]
    // Media is a public-facing gallery, unlike task/report attachments -- and
    // <img src="..."> can't attach an Authorization header, so this must be
    // reachable without a bearer token for the frontend to render it at all.
    public async Task<IActionResult> GetFile(long id)
    {
        var info = await _mediaService.GetFileInfoAsync(id, GetStorageRoot());
        if (info == null) return NotFound();

        var stream = new FileStream(info.FullPath, FileMode.Open, FileAccess.Read);
        return File(stream, info.ContentType);
    }

    [HttpDelete("items/{id:long}")]
    [Authorize(Roles = "STAFF,MANAGER,ADMIN")]
    public async Task<IActionResult> DeleteItem(long id)
    {
        var deleted = await _mediaService.DeleteItemAsync(id, GetStorageRoot());
        return deleted ? NoContent() : NotFound();
    }
}

public class CreateAlbumRequest
{
    public string Ten { get; set; } = string.Empty;
    public string? MoTa { get; set; }
}
