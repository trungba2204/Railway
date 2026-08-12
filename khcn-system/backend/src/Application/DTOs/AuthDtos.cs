using System.ComponentModel.DataAnnotations;

namespace KHCN.Application.DTOs;

public class LoginRequest
{
    [Required(ErrorMessage = "Tên đăng nhập không được để trống")]
    public string Username { get; set; } = string.Empty;

    [Required(ErrorMessage = "Mật khẩu không được để trống")]
    public string Password { get; set; } = string.Empty;
}

public class CurrentUserDto
{
    public long Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string HoTen { get; set; } = string.Empty;
    public List<string> Roles { get; set; } = new();
}

public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public int ExpiresIn { get; set; }
    public CurrentUserDto User { get; set; } = new();
}
