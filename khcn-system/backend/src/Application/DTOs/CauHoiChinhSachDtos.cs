namespace KHCN.Application.DTOs;

public class CauTraLoiDto
{
    public long Id { get; set; }
    public string NoiDung { get; set; } = string.Empty;
    public long NguoiTraLoiId { get; set; }
    public string? NguoiTraLoiHoTen { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CauHoiListDto
{
    public long Id { get; set; }
    public string TieuDe { get; set; } = string.Empty;
    public string TrangThai { get; set; } = string.Empty;
    public string? NguoiHoiHoTen { get; set; }
    public DateTime CreatedAt { get; set; }
    public int SoCauTraLoi { get; set; }
}

public class CauHoiDto : CauHoiListDto
{
    public string NoiDung { get; set; } = string.Empty;
    public long NguoiHoiId { get; set; }
    public List<CauTraLoiDto> CauTraLoi { get; set; } = new();
}

public class CauHoiCreateRequest
{
    public string TieuDe { get; set; } = string.Empty;
    public string NoiDung { get; set; } = string.Empty;
}

public class CauTraLoiCreateRequest
{
    public string NoiDung { get; set; } = string.Empty;
}
