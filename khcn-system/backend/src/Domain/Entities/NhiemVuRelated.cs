namespace KHCN.Domain.Entities;

public class NhiemVuLichSuTrangThai : BaseEntity
{
    public long NhiemVuId { get; set; }
    public string? TrangThaiCu { get; set; }
    public string TrangThaiMoi { get; set; } = string.Empty;
    public string? GhiChu { get; set; }
    public long? ThucHienBoi { get; set; }
    public DateTime ThucHienLuc { get; set; } = DateTime.UtcNow;

    public NhiemVuKhcn? NhiemVu { get; set; }
}

public class NhiemVuThanhVien : BaseEntity
{
    public long NhiemVuId { get; set; }
    public long CaNhanId { get; set; }
    public byte VaiTroId { get; set; }

    public NhiemVuKhcn? NhiemVu { get; set; }
    public CaNhan? CaNhan { get; set; }
    public VaiTroThanhVienNhiemVu? VaiTro { get; set; }
}

public class NhiemVuToChucPhoiHop : BaseEntity
{
    public long NhiemVuId { get; set; }
    public long ToChucId { get; set; }
    public string? CamKetCongViec { get; set; }

    public NhiemVuKhcn? NhiemVu { get; set; }
    public ToChuc? ToChuc { get; set; }
}

public class NhiemVuVanBan : BaseEntity
{
    public long NhiemVuId { get; set; }
    public long VanBanId { get; set; }
    public string? VaiTroVanBan { get; set; }

    public NhiemVuKhcn? NhiemVu { get; set; }
    public VanBan? VanBan { get; set; }
}

public class VaiTroThanhVienNhiemVu
{
    public byte Id { get; set; }
    public string Ma { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;

    public ICollection<NhiemVuThanhVien> NhiemVuThanhVien { get; set; } = new List<NhiemVuThanhVien>();
}
