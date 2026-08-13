namespace KHCN.Domain.Entities;

public class CauHoiChinhSach : BaseEntity
{
    public string TieuDe { get; set; } = string.Empty;
    public string NoiDung { get; set; } = string.Empty;
    public long NguoiHoiId { get; set; }
    public string TrangThai { get; set; } = "MO"; // MO | DA_TRA_LOI

    public User? NguoiHoi { get; set; }
    public ICollection<CauTraLoiChinhSach> CauTraLoi { get; set; } = new List<CauTraLoiChinhSach>();
}

public class CauTraLoiChinhSach : BaseEntity
{
    public long CauHoiId { get; set; }
    public string NoiDung { get; set; } = string.Empty;
    public long NguoiTraLoiId { get; set; }

    public CauHoiChinhSach? CauHoi { get; set; }
    public User? NguoiTraLoi { get; set; }
}
