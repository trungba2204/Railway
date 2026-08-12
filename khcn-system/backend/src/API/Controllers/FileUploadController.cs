using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/files")]
[Authorize]
public class FileUploadController : ControllerBase
{
    private const long MaxFileSize = 20 * 1024 * 1024; // 20 MB

    private readonly IFileAttachmentService _fileAttachmentService;
    private readonly IConfiguration _config;
    private readonly IWebHostEnvironment _env;

    public FileUploadController(IFileAttachmentService fileAttachmentService, IConfiguration config, IWebHostEnvironment env)
    {
        _fileAttachmentService = fileAttachmentService;
        _config = config;
        _env = env;
    }

    private string GetStorageRoot()
    {
        var relativePath = _config["Storage:Path"] ?? "Storage/Uploads";
        return Path.Combine(_env.ContentRootPath, relativePath);
    }

    [HttpGet]
    public async Task<IActionResult> GetByEntity([FromQuery] string entityType, [FromQuery] long entityId)
    {
        if (!_fileAttachmentService.IsAllowedEntityType(entityType))
            return BadRequest("Loại đối tượng không hợp lệ");

        return Ok(await _fileAttachmentService.GetByEntityAsync(entityType, entityId));
    }

    [HttpPost("upload")]
    [RequestSizeLimit(MaxFileSize)]
    public async Task<IActionResult> Upload([FromForm] IFormFile file, [FromForm] string entityType, [FromForm] long entityId)
    {
        await using var stream = file.OpenReadStream();

        var (success, error, dto) = await _fileAttachmentService.UploadAsync(
            entityType, entityId, file.FileName, file.ContentType, file.Length, stream, GetStorageRoot());

        return success ? Ok(new { id = dto!.Id, fileName = dto.FileName }) : BadRequest(error);
    }

    [HttpGet("{id:long}/download")]
    public async Task<IActionResult> Download(long id)
    {
        var info = await _fileAttachmentService.GetDownloadInfoAsync(id, GetStorageRoot());
        if (info == null)
            return NotFound();

        var stream = new FileStream(info.FullPath, FileMode.Open, FileAccess.Read);
        return File(stream, info.ContentType, info.FileName);
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var deleted = await _fileAttachmentService.DeleteAsync(id, GetStorageRoot());
        return deleted ? NoContent() : NotFound();
    }
}
