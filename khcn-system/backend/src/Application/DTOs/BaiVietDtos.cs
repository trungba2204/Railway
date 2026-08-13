namespace KHCN.Application.DTOs;

public class BaiVietListDto
{
    public long Id { get; set; }
    public string TieuDe { get; set; } = string.Empty;
    public string TomTat { get; set; } = string.Empty;
    public string? DanhMucTen { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public DateTime? NgayDang { get; set; }
}

public class BaiVietDto : BaiVietListDto
{
    public string NoiDung { get; set; } = string.Empty;
    public long DanhMucId { get; set; }
    public long TacGiaId { get; set; }
    public string? TacGiaHoTen { get; set; }
    public string? LyDoTuChoi { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class BaiVietCreateRequest
{
    public string TieuDe { get; set; } = string.Empty;
    public long DanhMucId { get; set; }
    public string TomTat { get; set; } = string.Empty;
    public string NoiDung { get; set; } = string.Empty;
}

public class BaiVietRejectRequest
{
    public string LyDo { get; set; } = string.Empty;
}

public class DanhMucBaiVietDto
{
    public long Id { get; set; }
    public string Ten { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
}
