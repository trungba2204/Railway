using System.ComponentModel.DataAnnotations;

namespace KHCN.Application.DTOs;

public class CreateHoiDongRequest
{
    [Required]
    public byte LoaiHoiDongId { get; set; }

    public long? NhiemVuId { get; set; }

    [StringLength(200)]
    public string? ChuyenNganh { get; set; }

    [Range(2000, 2100)]
    public short? Nam { get; set; }
}

public class AddMemberRequest
{
    [Required]
    public long CaNhanId { get; set; }

    [Required]
    public byte VaiTroId { get; set; }
}

public class ConcludeHoiDongRequest
{
    public string? KetLuan { get; set; }
}

public class VaiTroHoiDongDto
{
    public byte Id { get; set; }
    public string Ma { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;
}

public class LoaiHoiDongDto
{
    public byte Id { get; set; }
    public string Ma { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;
    public byte SoLuongToiThieu { get; set; }
    public byte SoLuongToiDa { get; set; }
}

public class HoiDongListDto
{
    public long Id { get; set; }
    public byte LoaiHoiDongId { get; set; }
    public long? NhiemVuId { get; set; }
    public string? ChuyenNganh { get; set; }
    public short? Nam { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public int SoThanhVien { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class HoiDongThanhVienDto
{
    public long Id { get; set; }
    public long CaNhanId { get; set; }
    public byte VaiTroId { get; set; }
    public bool VangMat { get; set; }
    public string? LyDoVangMat { get; set; }
    public string? CaNhanHoTen { get; set; }
    public string? VaiTroTen { get; set; }
}

public class HoiDongDetailDto
{
    public long Id { get; set; }
    public byte LoaiHoiDongId { get; set; }
    public long? NhiemVuId { get; set; }
    public string? ChuyenNganh { get; set; }
    public short? Nam { get; set; }
    public string TrangThai { get; set; } = string.Empty;
    public string? KetLuan { get; set; }
    public List<HoiDongThanhVienDto> ThanhVien { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
