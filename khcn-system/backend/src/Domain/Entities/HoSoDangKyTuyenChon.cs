namespace KHCN.Domain.Entities;

public class HoSoDangKyTuyenChon : BaseEntity
{
    public long NhiemVuId { get; set; }
    public long ToChucDangKyId { get; set; }
    public long CaNhanDangKyId { get; set; }
    public long? ThuyetMinhId { get; set; }
    public DateTime NgayNop { get; set; }
    public bool NiemPhongHopLe { get; set; } = true;
    public bool? HoSoHopLe { get; set; }
    public string? LyDoKhongHopLe { get; set; }
    public decimal? TongDiemTrungBinh { get; set; }
    public decimal? DiemNoiDung { get; set; }
    public decimal? DiemNangLuc { get; set; }
    public int? XepHang { get; set; }
    public string TrangThai { get; set; } = "DA_NOP";

    public NhiemVuKhcn? NhiemVu { get; set; }
    public ToChuc? ToChucDangKy { get; set; }
    public CaNhan? CaNhanDangKy { get; set; }
    public ThuyetMinhNhiemVu? ThuyetMinh { get; set; }
    public NangLucToChuc? NangLuc { get; set; }
    public ICollection<PhanCongPhanBien> PhanCongPhanBien { get; set; } = new List<PhanCongPhanBien>();
    public ICollection<PhieuNhanXet> PhieuNhanXet { get; set; } = new List<PhieuNhanXet>();
    public ICollection<PhieuChamDiem> PhieuChamDiem { get; set; } = new List<PhieuChamDiem>();
}

public class NangLucToChuc : BaseEntity
{
    public long HoSoId { get; set; }
    public string? ChucNangNhiemVu { get; set; }
    public int? SoCanBoTienSi { get; set; }
    public int? SoCanBoThacSi { get; set; }
    public int? SoCanBoDaiHoc { get; set; }
    public string? KinhNghiemThanhTuu { get; set; }
    public string? CoSoVatChat { get; set; }
    public string? KhaNangHuyDongVon { get; set; }

    public HoSoDangKyTuyenChon? HoSo { get; set; }
}
