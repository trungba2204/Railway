namespace KHCN.Domain.Entities;

public class ThuyetMinhNhiemVu : BaseEntity
{
    public long NhiemVuId { get; set; }
    public string MauPhuLuc { get; set; } = string.Empty;
    public string? TongQuanNghienCuu { get; set; }
    public string? DoiTuongPhamVi { get; set; }
    public string? PhuongPhapNghienCuu { get; set; }
    public string? DuKienKetQua { get; set; }
    public string? DiaChiUngDung { get; set; }
    public string? HieuQua { get; set; }
    public decimal? KinhPhiTctCap { get; set; }
    public decimal? KinhPhiTuCo { get; set; }
    public decimal? KinhPhiKhac { get; set; }
    public decimal? TongKinhPhi { get; set; }
    public string TrangThai { get; set; } = "DU_THAO";
    public DateTime? NgayPheDuyet { get; set; }

    public NhiemVuKhcn? NhiemVu { get; set; }
    public ICollection<NoiDungCongViec> NoiDungCongViec { get; set; } = new List<NoiDungCongViec>();
    public ICollection<DuToanKhoanChi> DuToanKhoanChi { get; set; } = new List<DuToanKhoanChi>();
    public ICollection<HoSoDangKyTuyenChon> HoSoDangKy { get; set; } = new List<HoSoDangKyTuyenChon>();
}

public class NoiDungCongViec : BaseEntity
{
    public long ThuyetMinhId { get; set; }
    public int ThuTu { get; set; }
    public string NoiDung { get; set; } = string.Empty;
    public string? SanPhamPhaiDat { get; set; }
    public DateTime? TuNgay { get; set; }
    public DateTime? DenNgay { get; set; }
    public string? CoQuanThucHien { get; set; }

    public ThuyetMinhNhiemVu? ThuyetMinh { get; set; }
}

public class KhoanMucChi
{
    public byte Id { get; set; }
    public string Ma { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;

    public ICollection<DuToanKhoanChi> DuToanKhoanChi { get; set; } = new List<DuToanKhoanChi>();
}

public class DuToanKhoanChi : BaseEntity
{
    public long ThuyetMinhId { get; set; }
    public byte KhoanMucChiId { get; set; }
    public string? NoiDung { get; set; }
    public decimal ThanhTien { get; set; }
    public decimal NguyenTctCap { get; set; }
    public decimal NguyenTuCo { get; set; }
    public decimal NguyenKhac { get; set; }

    public ThuyetMinhNhiemVu? ThuyetMinh { get; set; }
    public KhoanMucChi? KhoanMucChi { get; set; }
}
