namespace KHCN.Application.DTOs;

public class VanBanListDto
{
    public long Id { get; set; }
    public short Nam { get; set; }
    public string SoHieuVanBan { get; set; } = string.Empty;
    public string TrichYeuVanBan { get; set; } = string.Empty;
    public string NguoiKy { get; set; } = string.Empty;
    public DateTime NgayBanHanh { get; set; }
    public string TrangThai { get; set; } = string.Empty;
}

public class VanBanDto : VanBanListDto
{
    public string? NguoiDuyetHoTen { get; set; }
    public DateTime? NgayDuyet { get; set; }
    public string? LyDoTuChoi { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class VanBanCreateRequest
{
    public short Nam { get; set; }
    public string SoHieuVanBan { get; set; } = string.Empty;
    public string TrichYeuVanBan { get; set; } = string.Empty;
    public string NguoiKy { get; set; } = string.Empty;
    public DateTime NgayBanHanh { get; set; }
}

public class VanBanRejectRequest
{
    public string LyDo { get; set; } = string.Empty;
}
