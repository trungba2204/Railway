namespace KHCN.Domain.Entities;

public class SuKien : BaseEntity
{
    public string TieuDe { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public DateTime ThoiGianBatDau { get; set; }
    public DateTime ThoiGianKetThuc { get; set; }
    public bool CaNgay { get; set; }
    public string? DiaDiem { get; set; }
    public long? PhongBanId { get; set; }
    public long NguoiTaoId { get; set; }

    public PhongBan? PhongBan { get; set; }
    public User? NguoiTao { get; set; }
}
