namespace KHCN.Domain.Entities;

public class PhongBan : BaseEntity
{
    public string MaPhongBan { get; set; } = string.Empty;
    public string TenPhongBan { get; set; } = string.Empty;
    public string? MoTa { get; set; }

    public ICollection<User> Users { get; set; } = new List<User>();
}
