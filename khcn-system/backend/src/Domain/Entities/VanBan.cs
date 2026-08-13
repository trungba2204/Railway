namespace KHCN.Domain.Entities;

public class VanBan : BaseEntity
{
    public short Nam { get; set; }
    public string SoHieuVanBan { get; set; } = string.Empty;
    public string TrichYeuVanBan { get; set; } = string.Empty;
    public string NguoiKy { get; set; } = string.Empty;
    public DateTime NgayBanHanh { get; set; }
    public string TrangThai { get; set; } = "NHAP"; // NHAP | CHO_DUYET | DA_DUYET | TU_CHOI
    public long? NguoiDuyetId { get; set; }
    public DateTime? NgayDuyet { get; set; }
    public string? LyDoTuChoi { get; set; }

    public User? NguoiDuyet { get; set; }
    public ICollection<VanBanDinhKem> DinhKem { get; set; } = new List<VanBanDinhKem>();
    public ICollection<NhiemVuVanBan> NhiemVuVanBan { get; set; } = new List<NhiemVuVanBan>();
    public ICollection<HoiDong> HoiDong { get; set; } = new List<HoiDong>();
    public ICollection<BienBanKiemPhieu> BienBanKiemPhieu { get; set; } = new List<BienBanKiemPhieu>();
    public ICollection<BienBanHop> BienBanHop { get; set; } = new List<BienBanHop>();
    public ICollection<HopDongKhcn> HopDong { get; set; } = new List<HopDongKhcn>();
    public ICollection<PhuLucHopDong> PhuLucHopDong { get; set; } = new List<PhuLucHopDong>();
    public ICollection<TaiSanNhiemVu> TaiSan { get; set; } = new List<TaiSanNhiemVu>();
    public ICollection<ChuatGiaoKetQua> ChuatGiaoKetQua { get; set; } = new List<ChuatGiaoKetQua>();
    public ICollection<ThanhLyHopDong> ThanhLyHopDong { get; set; } = new List<ThanhLyHopDong>();
}

public class VanBanDinhKem : BaseEntity
{
    public long VanBanId { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }

    public VanBan? VanBan { get; set; }
}

public class TaiLieuDinhKem : BaseEntity
{
    public string EntityType { get; set; } = string.Empty;
    public long EntityId { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }
}
