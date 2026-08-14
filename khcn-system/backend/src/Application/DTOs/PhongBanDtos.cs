namespace KHCN.Application.DTOs;

public class PhongBanDto
{
    public long Id { get; set; }
    public string MaPhongBan { get; set; } = string.Empty;
    public string TenPhongBan { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public long? ParentPhongBanId { get; set; }
}

public class PhongBanCreateRequest
{
    public string MaPhongBan { get; set; } = string.Empty;
    public string TenPhongBan { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public long? ParentPhongBanId { get; set; }
}
