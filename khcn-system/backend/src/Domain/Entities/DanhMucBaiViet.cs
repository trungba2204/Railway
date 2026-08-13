namespace KHCN.Domain.Entities;

public class DanhMucBaiViet : BaseEntity
{
    public string Ten { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;

    public ICollection<BaiViet> BaiViet { get; set; } = new List<BaiViet>();
}
