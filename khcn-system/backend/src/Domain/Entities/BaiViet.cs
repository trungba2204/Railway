namespace KHCN.Domain.Entities;

public class BaiViet : BaseEntity
{
    public string TieuDe { get; set; } = string.Empty;
    public string TomTat { get; set; } = string.Empty;
    public string NoiDung { get; set; } = string.Empty;
    public long DanhMucId { get; set; }
    public long TacGiaId { get; set; }
    public string TrangThai { get; set; } = "NHAP"; // NHAP | CHO_DUYET | DA_DANG | TU_CHOI
    public DateTime? NgayDang { get; set; }
    public string? LyDoTuChoi { get; set; }

    public DanhMucBaiViet? DanhMuc { get; set; }
    public User? TacGia { get; set; }
}
