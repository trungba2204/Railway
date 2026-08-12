namespace KHCN.Application.DTOs;

public class CaNhanListDto
{
    public long Id { get; set; }
    public string HoTen { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? DienThoai { get; set; }
    public string? HocHam { get; set; }
    public string? HocVi { get; set; }
    public string? ChucDanh { get; set; }
}

public class CaNhanDetailDto : CaNhanListDto
{
    public short? NamSinh { get; set; }
    public string? GioiTinh { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
