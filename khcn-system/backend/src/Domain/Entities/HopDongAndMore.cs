namespace KHCN.Domain.Entities;

public class HopDongKhcn : BaseEntity
{
    public long NhiemVuId { get; set; }
    public string SoHopDong { get; set; } = string.Empty;
    public DateTime NgayKy { get; set; }
    public string HinhThucKhoanChi { get; set; } = string.Empty;
    public decimal TongKinhPhi { get; set; }
    public string? BenANguoiDaiDien { get; set; }
    public long? BenBToChucId { get; set; }
    public string? BenBNguoiDaiDien { get; set; }
    public short? ThoiGianThucHienThang { get; set; }
    public string TrangThai { get; set; } = "CON_HIEU_LUC";
    public long? VanBanId { get; set; }

    public NhiemVuKhcn? NhiemVu { get; set; }
    public ToChuc? BenBToChuc { get; set; }
    public VanBan? VanBan { get; set; }
    public ICollection<PhuLucHopDong> PhuLucHopDong { get; set; } = new List<PhuLucHopDong>();
    public ThanhLyHopDong? ThanhLy { get; set; }
}

public class PhuLucHopDong : BaseEntity
{
    public long HopDongId { get; set; }
    public string LoaiDieuChinh { get; set; } = string.Empty;
    public string? NoiDung { get; set; }
    public DateTime? NgayKetThucMoi { get; set; }
    public long? VanBanId { get; set; }

    public HopDongKhcn? HopDong { get; set; }
    public VanBan? VanBan { get; set; }
}

public class BaoCao : BaseEntity
{
    public long NhiemVuId { get; set; }
    public string LoaiBaoCao { get; set; } = string.Empty;
    public string? TieuDe { get; set; }
    public string? NoiDung { get; set; }
    public DateTime? KyBaoCao { get; set; }
    public string TrangThai { get; set; } = "DU_THAO";

    public NhiemVuKhcn? NhiemVu { get; set; }
}

public class KetQuaNghienCuu : BaseEntity
{
    public long NhiemVuId { get; set; }
    public string TenKetQua { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public string? DangKetQua { get; set; }

    public NhiemVuKhcn? NhiemVu { get; set; }
    public ICollection<ChuatGiaoKetQua> ChuatGiaoKetQua { get; set; } = new List<ChuatGiaoKetQua>();
}

public class ChuatGiaoKetQua : BaseEntity
{
    public long KetQuaId { get; set; }
    public long ToChucNhanId { get; set; }
    public string? NguoiNhan { get; set; }
    public DateTime NgayChuatGiao { get; set; }
    public long? VanBanId { get; set; }
    public DateTime? HanBaoCao3NamTu { get; set; }

    public KetQuaNghienCuu? KetQua { get; set; }
    public ToChuc? ToChucNhan { get; set; }
    public VanBan? VanBan { get; set; }
}

public class TaiSanNhiemVu : BaseEntity
{
    public long NhiemVuId { get; set; }
    public string TenTaiSan { get; set; } = string.Empty;
    public string? NguonHinhThanh { get; set; }
    public decimal? GiaTri { get; set; }
    public string? HinhThucXuLy { get; set; }
    public long? VanBanXuLyId { get; set; }

    public NhiemVuKhcn? NhiemVu { get; set; }
    public VanBan? VanBanXuLy { get; set; }
}

public class XuLyKhongHoanThanh : BaseEntity
{
    public long NhiemVuId { get; set; }
    public string NguyenNhan { get; set; } = string.Empty;
    public string? LyDo { get; set; }
    public long? HoiDongDiemDungId { get; set; }
    public decimal? KinhPhiDaTamUng { get; set; }
    public decimal? KinhPhiDaSuDung { get; set; }
    public decimal? KinhPhiDuocThanhToan { get; set; }
    public decimal? KinhPhiPhaiHoanTra { get; set; }
    public decimal? TyLeThuHoi { get; set; }
    public long? QuyetDinhDinhChiId { get; set; }
    public DateTime? HanCamDangKyChuNhiemDen { get; set; }
    public DateTime? HanCamDonViTuyenChonDen { get; set; }

    public NhiemVuKhcn? NhiemVu { get; set; }
    public HoiDong? HoiDongDiemDung { get; set; }
    public VanBan? QuyetDinhDinhChi { get; set; }
}

public class ThanhLyHopDong : BaseEntity
{
    public long HopDongId { get; set; }
    public string KetQua { get; set; } = string.Empty;
    public decimal? TongKinhPhiQuyetToan { get; set; }
    public decimal? KinhPhiPhaiHoanTra { get; set; }
    public long? VanBanId { get; set; }
    public DateTime NgayThanhLy { get; set; }

    public HopDongKhcn? HopDong { get; set; }
    public VanBan? VanBan { get; set; }
}

public class AuditLog : BaseEntity
{
    public string EntityType { get; set; } = string.Empty;
    public long EntityId { get; set; }
    public string HanhDong { get; set; } = string.Empty;
    public string? GiaTriCu { get; set; }
    public string? GiaTriMoi { get; set; }
    public long? ThucHienBoi { get; set; }
    public string? DiaChiIp { get; set; }
    public DateTime ThucHienLuc { get; set; } = DateTime.UtcNow;

    public User? ThucHienBy { get; set; }
}
