namespace KHCN.Domain.Entities;

public class NhiemVuKhcn : BaseEntity
{
    public string? MaNhiemVu { get; set; }
    public string TenNhiemVu { get; set; } = string.Empty;
    public byte LoaiNhiemVuId { get; set; }
    public byte LinhVucId { get; set; }
    public short NamKeHoach { get; set; }
    public string? MucTieu { get; set; }
    public string? NoiDungChinh { get; set; }
    public short? ThoiGianThang { get; set; }
    public DateTime? NgayBatDau { get; set; }
    public DateTime? NgayKetThuc { get; set; }
    public decimal? TongKinhPhi { get; set; }
    public string? DiaChiApDung { get; set; }
    public long? DonViChuTriId { get; set; }
    public long? ChuNhiemId { get; set; }
    public string TrangThai { get; set; } = "DE_XUAT";
    public string? XepLoaiNghiemThu { get; set; }

    public LoaiNhiemVu? LoaiNhiemVu { get; set; }
    public LinhVucNghienCuu? LinhVuc { get; set; }
    public ToChuc? DonViChuTri { get; set; }
    public CaNhan? ChuNhiem { get; set; }
    public ICollection<NhiemVuLichSuTrangThai> LichSuTrangThai { get; set; } = new List<NhiemVuLichSuTrangThai>();
    public ICollection<NhiemVuThanhVien> ThanhVien { get; set; } = new List<NhiemVuThanhVien>();
    public ICollection<NhiemVuToChucPhoiHop> ToChucPhoiHop { get; set; } = new List<NhiemVuToChucPhoiHop>();
    public ICollection<NhiemVuVanBan> VanBan { get; set; } = new List<NhiemVuVanBan>();
    public DeXuatNhiemVu? DeXuat { get; set; }
    public ThuyetMinhNhiemVu? ThuyetMinh { get; set; }
    public ICollection<HoSoDangKyTuyenChon> HoSoDangKy { get; set; } = new List<HoSoDangKyTuyenChon>();
    public ICollection<HoiDong> HoiDong { get; set; } = new List<HoiDong>();
    public HopDongKhcn? HopDong { get; set; }
    public ICollection<BaoCao> BaoCao { get; set; } = new List<BaoCao>();
    public ICollection<KetQuaNghienCuu> KetQuaNghienCuu { get; set; } = new List<KetQuaNghienCuu>();
    public ICollection<TaiSanNhiemVu> TaiSan { get; set; } = new List<TaiSanNhiemVu>();
    public XuLyKhongHoanThanh? XuLyKhongHoanThanh { get; set; }
}

public class LoaiNhiemVu
{
    public byte Id { get; set; }
    public string Ma { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;

    public ICollection<NhiemVuKhcn> NhiemVu { get; set; } = new List<NhiemVuKhcn>();
}

public class LinhVucNghienCuu
{
    public byte Id { get; set; }
    public string Ma { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;

    public ICollection<NhiemVuKhcn> NhiemVu { get; set; } = new List<NhiemVuKhcn>();
}
