namespace KHCN.Domain.Entities;

public class PhongBan : BaseEntity
{
    public string MaPhongBan { get; set; } = string.Empty;
    public string TenPhongBan { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public long? ParentPhongBanId { get; set; }

    public PhongBan? ParentPhongBan { get; set; }
    public ICollection<PhongBan> ChildPhongBan { get; set; } = new List<PhongBan>();
    public ICollection<User> Users { get; set; } = new List<User>();
}
