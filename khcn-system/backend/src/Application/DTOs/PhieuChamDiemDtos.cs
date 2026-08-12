using System.ComponentModel.DataAnnotations;

namespace KHCN.Application.DTOs;

public class CreatePhieuChamDiemRequest
{
    [Required]
    public long HoiDongId { get; set; }

    [Required]
    public long CaNhanId { get; set; }

    [Range(0, 100)]
    public decimal? DiemNoiDung { get; set; }

    [Range(0, 100)]
    public decimal? DiemNangLuc { get; set; }

    [Range(0, 100)]
    public decimal? TongDiem { get; set; }

    public string? ChiTietDiemJson { get; set; }
}

public class UpdatePhieuChamDiemRequest
{
    public decimal? DiemNoiDung { get; set; }
    public decimal? DiemNangLuc { get; set; }
    public decimal? TongDiem { get; set; }
    public string? ChiTietDiemJson { get; set; }
}

public class PhieuChamDiemListDto
{
    public long Id { get; set; }
    public long HoiDongId { get; set; }
    public long CaNhanId { get; set; }
    public decimal? DiemNoiDung { get; set; }
    public decimal? DiemNangLuc { get; set; }
    public decimal TongDiem { get; set; }
    public string? CaNhanHoTen { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class PhieuChamDiemDetailDto : PhieuChamDiemListDto
{
    public string? ChiTietDiemJson { get; set; }
}
