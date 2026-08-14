namespace KHCN.Application.DTOs;

public class UserListDto
{
    public long Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? PhongBanTen { get; set; }
    public List<string> Roles { get; set; } = new();
    public bool IsActive { get; set; }
}

public class UserDto : UserListDto
{
    public string? DienThoai { get; set; }
    public string? HocHamHocVi { get; set; }
    public long? PhongBanId { get; set; }
    public List<long> RoleIds { get; set; } = new();
    public DateTime CreatedAt { get; set; }
}

public class UserCreateRequest
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public string InitialPassword { get; set; } = string.Empty;
    public long? PhongBanId { get; set; }
    public List<long> RoleIds { get; set; } = new();
}

public class UserUpdateRolesRequest
{
    public List<long> RoleIds { get; set; } = new();
}

public class RoleDto
{
    public long Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
}
