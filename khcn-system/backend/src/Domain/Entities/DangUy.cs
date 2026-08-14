namespace KHCN.Domain.Entities;

public class DangUy : BaseEntity
{
    public string Ten { get; set; } = string.Empty;
    public string? MoTa { get; set; }

    public ICollection<ChiBo> ChiBo { get; set; } = new List<ChiBo>();
}

public class ChiBo : BaseEntity
{
    public string Ten { get; set; } = string.Empty;
    public long DangUyId { get; set; }

    public DangUy? DangUy { get; set; }
    public ICollection<ChiBoThanhVien> ThanhVien { get; set; } = new List<ChiBoThanhVien>();
}

public class ChiBoThanhVien : BaseEntity
{
    public long ChiBoId { get; set; }
    public long UserId { get; set; }
    public string VaiTro { get; set; } = "DANG_VIEN"; // BI_THU | PHO_BI_THU | DANG_VIEN

    public ChiBo? ChiBo { get; set; }
    public User? User { get; set; }
}
