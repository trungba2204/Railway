namespace KHCN.Domain.Entities;

public class CaNhan : BaseEntity
{
    public long? UserId { get; set; }
    public string HoTen { get; set; } = string.Empty;
    public short? NamSinh { get; set; }
    public string? GioiTinh { get; set; }
    public string? HocHam { get; set; }
    public string? HocVi { get; set; }
    public string? ChucDanh { get; set; }
    public string? DienThoai { get; set; }
    public string? Email { get; set; }
    public string? DiaChiCoQuan { get; set; }
    public string? DiaChiNhaRieng { get; set; }
    public long? ToChucCongTacId { get; set; }

    public User? User { get; set; }
    public ToChuc? ToChucCongTac { get; set; }
    public LyLichKhoaHoc? LyLichKhoaHoc { get; set; }
    public ICollection<NhiemVuKhcn> NhiemVuChuNhiem { get; set; } = new List<NhiemVuKhcn>();
    public ICollection<NhiemVuThanhVien> NhiemVuThanhVien { get; set; } = new List<NhiemVuThanhVien>();
    public ICollection<HoiDongThanhVien> HoiDongThanhVien { get; set; } = new List<HoiDongThanhVien>();
    public ICollection<PhieuNhanXet> PhieuNhanXet { get; set; } = new List<PhieuNhanXet>();
    public ICollection<PhieuChamDiem> PhieuChamDiem { get; set; } = new List<PhieuChamDiem>();
}
