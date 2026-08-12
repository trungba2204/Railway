namespace KHCN.Domain.Entities;

public class ToChuc : BaseEntity
{
    public string TenToChuc { get; set; } = string.Empty;
    public string? DiaChi { get; set; }
    public string? NguoiDaiDien { get; set; }
    public string? DienThoai { get; set; }
    public string? Fax { get; set; }
    public string? Email { get; set; }
    public string? SoTaiKhoan { get; set; }
    public bool ThuocTct { get; set; } = true;

    public ICollection<NhiemVuKhcn> NhiemVuChuTri { get; set; } = new List<NhiemVuKhcn>();
    public ICollection<CaNhan> CaNhans { get; set; } = new List<CaNhan>();
    public ICollection<HoSoDangKyTuyenChon> HoSoDangKy { get; set; } = new List<HoSoDangKyTuyenChon>();
    public ICollection<NhiemVuToChucPhoiHop> ToChucPhoiHop { get; set; } = new List<NhiemVuToChucPhoiHop>();
    public ICollection<ChuatGiaoKetQua> ChuatGiaoKetQua { get; set; } = new List<ChuatGiaoKetQua>();
    public ICollection<HopDongKhcn> HopDongBenB { get; set; } = new List<HopDongKhcn>();
}
