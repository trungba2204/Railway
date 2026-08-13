namespace KHCN.Application.DTOs;

public class SuKienDto
{
    public long Id { get; set; }
    public string TieuDe { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public DateTime ThoiGianBatDau { get; set; }
    public DateTime ThoiGianKetThuc { get; set; }
    public bool CaNgay { get; set; }
    public string? DiaDiem { get; set; }
    public long? PhongBanId { get; set; }
    public string? PhongBanTen { get; set; }
    public long NguoiTaoId { get; set; }
    public string? NguoiTaoHoTen { get; set; }
}

public class SuKienCreateRequest
{
    public string TieuDe { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public DateTime ThoiGianBatDau { get; set; }
    public DateTime ThoiGianKetThuc { get; set; }
    public bool CaNgay { get; set; }
    public string? DiaDiem { get; set; }
    public long? PhongBanId { get; set; }
}
