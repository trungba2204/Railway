using System.ComponentModel.DataAnnotations;

namespace KHCN.Application.DTOs;

public class CreateBaoCaoRequest
{
    [Required]
    public long NhiemVuId { get; set; }

    public string? LoaiBaoCao { get; set; }
    public DateTime? KyBaoCao { get; set; }

    [StringLength(300)]
    public string? TieuDe { get; set; }

    public string? NoiDung { get; set; }
}

public class UpdateBaoCaoRequest
{
    [StringLength(300)]
    public string? TieuDe { get; set; }
    public string? NoiDung { get; set; }
    public DateTime? KyBaoCao { get; set; }
}

public class BaoCaoListDto
{
    public long Id { get; set; }
    public long NhiemVuId { get; set; }
    public string LoaiBaoCao { get; set; } = string.Empty;
    public string TrangThai { get; set; } = string.Empty;
    public string? TieuDe { get; set; }
    public DateTime? KyBaoCao { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class BaoCaoDetailDto : BaoCaoListDto
{
    public string? NoiDung { get; set; }
}
