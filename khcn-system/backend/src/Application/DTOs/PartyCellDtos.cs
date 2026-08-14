namespace KHCN.Application.DTOs;

public class DangUyDto
{
    public long Id { get; set; }
    public string Ten { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public int SoChiBo { get; set; }
}

public class DangUyCreateRequest
{
    public string Ten { get; set; } = string.Empty;
    public string? MoTa { get; set; }
}

public class ChiBoThanhVienDto
{
    public long Id { get; set; }
    public long UserId { get; set; }
    public string? UserHoTen { get; set; }
    public string VaiTro { get; set; } = string.Empty;
}

public class ChiBoListDto
{
    public long Id { get; set; }
    public string Ten { get; set; } = string.Empty;
    public long DangUyId { get; set; }
    public string? DangUyTen { get; set; }
    public int SoThanhVien { get; set; }
}

public class ChiBoDto : ChiBoListDto
{
    public List<ChiBoThanhVienDto> ThanhVien { get; set; } = new();
}

public class ChiBoCreateRequest
{
    public string Ten { get; set; } = string.Empty;
    public long DangUyId { get; set; }
}

public class ChiBoAddMemberRequest
{
    public long UserId { get; set; }
    public string VaiTro { get; set; } = "DANG_VIEN";
}
