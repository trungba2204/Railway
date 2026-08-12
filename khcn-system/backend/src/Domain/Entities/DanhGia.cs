namespace KHCN.Domain.Entities;

public class PhanCongPhanBien : BaseEntity
{
    public long HoiDongId { get; set; }
    public long? HoSoId { get; set; }
    public long? NhiemVuId { get; set; }
    public long PhanBien1Id { get; set; }
    public long? PhanBien2Id { get; set; }

    public HoiDong? HoiDong { get; set; }
    public HoSoDangKyTuyenChon? HoSo { get; set; }
    public NhiemVuKhcn? NhiemVu { get; set; }
    public CaNhan? PhanBien1 { get; set; }
    public CaNhan? PhanBien2 { get; set; }
}

public class PhieuNhanXet : BaseEntity
{
    public long HoiDongId { get; set; }
    public long? HoSoId { get; set; }
    public long? NhiemVuId { get; set; }
    public long CaNhanId { get; set; }
    public bool LaPhanBien { get; set; }
    public string? NoiDungNhanXet { get; set; }
    public string? UuDiem { get; set; }
    public string? HanChe { get; set; }
    public string? KienNghi { get; set; }
    public string? KetLuan { get; set; }

    public HoiDong? HoiDong { get; set; }
    public HoSoDangKyTuyenChon? HoSo { get; set; }
    public NhiemVuKhcn? NhiemVu { get; set; }
    public CaNhan? CaNhan { get; set; }
}

public class PhieuChamDiem : BaseEntity
{
    public long HoiDongId { get; set; }
    public long? HoSoId { get; set; }
    public long? NhiemVuId { get; set; }
    public long? DeXuatId { get; set; }
    public long CaNhanId { get; set; }
    public decimal? DiemNoiDung { get; set; }
    public decimal? DiemNangLuc { get; set; }
    public decimal TongDiem { get; set; }
    public string? ChiTietDiemJson { get; set; }

    public HoiDong? HoiDong { get; set; }
    public HoSoDangKyTuyenChon? HoSo { get; set; }
    public NhiemVuKhcn? NhiemVu { get; set; }
    public DeXuatNhiemVu? DeXuat { get; set; }
    public CaNhan? CaNhan { get; set; }
}

public class BienBanKiemPhieu : BaseEntity
{
    public long HoiDongId { get; set; }
    public int SoPhieuPhatRa { get; set; }
    public int SoPhieuThuVe { get; set; }
    public int SoPhieuHopLe { get; set; }
    public long TruongBanId { get; set; }
    public long? ThanhVien1Id { get; set; }
    public long? ThanhVien2Id { get; set; }
    public long? VanBanId { get; set; }

    public HoiDong? HoiDong { get; set; }
    public CaNhan? TruongBan { get; set; }
    public VanBan? VanBan { get; set; }
}

public class BienBanHop : BaseEntity
{
    public string LoaiBienBan { get; set; } = string.Empty;
    public long? HoiDongId { get; set; }
    public long? NhiemVuId { get; set; }
    public long? VanBanId { get; set; }
    public string? KetQua { get; set; }
    public decimal? DiemTrungBinh { get; set; }
    public string? KetLuan { get; set; }
    public string? KienNghi { get; set; }

    public HoiDong? HoiDong { get; set; }
    public NhiemVuKhcn? NhiemVu { get; set; }
    public VanBan? VanBan { get; set; }
}
