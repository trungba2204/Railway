using System.ComponentModel.DataAnnotations;

namespace KHCN.Application.DTOs;

public class NhiemVuCreateRequest
{
    [StringLength(50)]
    public string? MaNhiemVu { get; set; }

    [Required(ErrorMessage = "Tên nhiệm vụ không được để trống")]
    [StringLength(500, ErrorMessage = "Tên nhiệm vụ tối đa 500 ký tự")]
    public string TenNhiemVu { get; set; } = string.Empty;

    [Required]
    public byte LoaiNhiemVuId { get; set; }

    [Required]
    public byte LinhVucId { get; set; }

    [Range(2000, 2100, ErrorMessage = "Năm kế hoạch không hợp lệ")]
    public short NamKeHoach { get; set; }

    public string? MucTieu { get; set; }
    public string? NoiDungChinh { get; set; }

    [Range(1, 120)]
    public short? ThoiGianThang { get; set; }

    [Range(0, double.MaxValue)]
    public decimal? TongKinhPhi { get; set; }
}

public class NhiemVuUpdateRequest
{
    [StringLength(500)]
    public string? TenNhiemVu { get; set; }

    public string? MucTieu { get; set; }
    public string? NoiDungChinh { get; set; }
}

public class ChangeStatusRequest
{
    [Required(ErrorMessage = "Trạng thái mới không được để trống")]
    public string NewStatus { get; set; } = string.Empty;

    public string? GhiChu { get; set; }
}

public class NhiemVuHoiDongSummaryDto
{
    public long Id { get; set; }
    public string TrangThai { get; set; } = string.Empty;
}

public class NhiemVuDto
{
    public long Id { get; set; }
    public string? MaNhiemVu { get; set; }
    public string TenNhiemVu { get; set; } = string.Empty;
    public byte LoaiNhiemVuId { get; set; }
    public byte LinhVucId { get; set; }
    public short NamKeHoach { get; set; }
    public string? MucTieu { get; set; }
    public string? NoiDungChinh { get; set; }
    public short? ThoiGianThang { get; set; }
    public decimal? TongKinhPhi { get; set; }
    public DateTime? NgayBatDau { get; set; }
    public DateTime? NgayKetThuc { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public string? XepLoaiNghiemThu { get; set; }
    public long? DonViChuTriId { get; set; }
    public long? ChuNhiemId { get; set; }
    public List<NhiemVuHoiDongSummaryDto> HoiDong { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class NhiemVuListDto
{
    public long Id { get; set; }
    public string? MaNhiemVu { get; set; }
    public string TenNhiemVu { get; set; } = string.Empty;
    public short NamKeHoach { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public long? DonViChuTriId { get; set; }
    public long? ChuNhiemId { get; set; }
    public string? ChuNhiemHoTen { get; set; }
    public string? DonViChuTriTen { get; set; }
    public string? LinhVucTen { get; set; }
    public DateTime? NgayBatDau { get; set; }
    public DateTime? NgayKetThuc { get; set; }
}
