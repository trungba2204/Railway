using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using KHCN.Application.Services.Interfaces;

namespace KHCN.Api.Controllers;

[ApiController]
[Route("api/search")]
[Authorize]
public class SearchController : ControllerBase
{
    private readonly ISearchService _searchService;

    public SearchController(ISearchService searchService)
    {
        _searchService = searchService;
    }

    [HttpGet]
    public async Task<IActionResult> Search([FromQuery] string q)
    {
        if (string.IsNullOrWhiteSpace(q))
            return BadRequest(new { message = "Vui lòng nhập từ khóa tìm kiếm." });

        var canSeeUnpublishedNews = User.IsInRole("STAFF") || User.IsInRole("REVIEWER") || User.IsInRole("MANAGER") || User.IsInRole("ADMIN");
        return Ok(await _searchService.SearchAsync(q, canSeeUnpublishedNews));
    }
}
