namespace KHCN.Domain.Entities;

public class User : BaseEntity
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string? HocHamHocVi { get; set; }
    public string? DienThoai { get; set; }
    public long? PhongBanId { get; set; }
    public bool IsActive { get; set; } = true;

    public PhongBan? PhongBan { get; set; }
    public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
}
