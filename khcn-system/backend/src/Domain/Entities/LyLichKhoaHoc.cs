namespace KHCN.Domain.Entities;

public class LyLichKhoaHoc : BaseEntity
{
    public long CaNhanId { get; set; }
    public string? QuaTrinhDaoTao { get; set; }
    public string? QuaTrinhCongTac { get; set; }
    public string? CongTrinhCongBo { get; set; }
    public string? NhiemVuDaChuTri { get; set; }
    public string? GiaiThuong { get; set; }
    public long? FileDinhKemId { get; set; }

    public CaNhan? CaNhan { get; set; }
}
