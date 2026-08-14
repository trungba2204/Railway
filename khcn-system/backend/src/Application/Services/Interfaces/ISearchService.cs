using KHCN.Application.DTOs;

namespace KHCN.Application.Services.Interfaces;

public interface ISearchService
{
    Task<GlobalSearchResultDto> SearchAsync(string q, bool canSeeUnpublishedNews);
}
