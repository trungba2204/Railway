namespace KHCN.Domain.Entities;

public class DeXuatNhiemVu : BaseEntity
{
    public long NhiemVuId { get; set; }
    public long DonViDeXuatId { get; set; }
    public string? GiaiThichCapThiet { get; set; }
    public string? SanPhamDuKien { get; set; }
    public decimal? DiemTrungBinh { get; set; }
    public string? KetQua { get; set; }
    public string TrangThai { get; set; } = "CHO_DANH_GIA";

    public NhiemVuKhcn? NhiemVu { get; set; }
    public ToChuc? DonViDeXuat { get; set; }
}

public class DanhMucNhiemVu : BaseEntity
{
    public short Nam { get; set; }
    public string? ChuyenNganh { get; set; }
    public string LoaiDanhMuc { get; set; } = string.Empty;
    public long? QuyetDinhPheDuyetId { get; set; }

    public VanBan? QuyetDinhPheDuyet { get; set; }
    public ICollection<DanhMucNhiemVuItem> DanhMucItems { get; set; } = new List<DanhMucNhiemVuItem>();
}

public class DanhMucNhiemVuItem : BaseEntity
{
    public long DanhMucId { get; set; }
    public long NhiemVuId { get; set; }
    public int? ThuTu { get; set; }

    public DanhMucNhiemVu? DanhMuc { get; set; }
    public NhiemVuKhcn? NhiemVu { get; set; }
}
