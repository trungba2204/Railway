namespace KHCN.Application.DTOs;

public class SearchResultDto
{
    public List<BaiVietListDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
}

public class VanBanSearchResultDto
{
    public List<VanBanListDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
}

public class NhiemVuSearchResultDto
{
    public List<NhiemVuListDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
}

public class CauHoiSearchResultDto
{
    public List<CauHoiListDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
}

public class GlobalSearchResultDto
{
    public SearchResultDto News { get; set; } = new();
    public VanBanSearchResultDto Documents { get; set; } = new();
    public NhiemVuSearchResultDto Tasks { get; set; } = new();
    public CauHoiSearchResultDto PolicyQuestions { get; set; } = new();
}
