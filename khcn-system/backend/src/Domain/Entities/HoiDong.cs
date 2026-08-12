namespace KHCN.Domain.Entities;

public class HoiDong : BaseEntity
{
    public byte LoaiHoiDongId { get; set; }
    public long? NhiemVuId { get; set; }
    public string? ChuyenNganh { get; set; }
    public short? Nam { get; set; }
    public long? QuyetDinhThanhLapId { get; set; }
    public DateTime? NgayHop { get; set; }
    public string TrangThai { get; set; } = "DA_THANH_LAP";
    public string? KetLuan { get; set; }

    public LoaiHoiDong? LoaiHoiDong { get; set; }
    public NhiemVuKhcn? NhiemVu { get; set; }
    public VanBan? QuyetDinhThanhLap { get; set; }
    public ICollection<HoiDongThanhVien> ThanhVien { get; set; } = new List<HoiDongThanhVien>();
    public ICollection<PhanCongPhanBien> PhanCongPhanBien { get; set; } = new List<PhanCongPhanBien>();
    public ICollection<PhieuNhanXet> PhieuNhanXet { get; set; } = new List<PhieuNhanXet>();
    public ICollection<PhieuChamDiem> PhieuChamDiem { get; set; } = new List<PhieuChamDiem>();
    public ICollection<BienBanKiemPhieu> BienBanKiemPhieu { get; set; } = new List<BienBanKiemPhieu>();
    public ICollection<BienBanHop> BienBanHop { get; set; } = new List<BienBanHop>();
}

public class LoaiHoiDong
{
    public byte Id { get; set; }
    public string Ma { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;
    public byte SoLuongToiThieu { get; set; }
    public byte SoLuongToiDa { get; set; }

    public ICollection<HoiDong> HoiDong { get; set; } = new List<HoiDong>();
}

public class HoiDongThanhVien : BaseEntity
{
    public long HoiDongId { get; set; }
    public long CaNhanId { get; set; }
    public byte VaiTroId { get; set; }
    public bool VangMat { get; set; }
    public string? LyDoVangMat { get; set; }

    public HoiDong? HoiDong { get; set; }
    public CaNhan? CaNhan { get; set; }
    public VaiTroHoiDong? VaiTro { get; set; }
}

public class VaiTroHoiDong
{
    public byte Id { get; set; }
    public string Ma { get; set; } = string.Empty;
    public string Ten { get; set; } = string.Empty;

    public ICollection<HoiDongThanhVien> HoiDongThanhVien { get; set; } = new List<HoiDongThanhVien>();
}
