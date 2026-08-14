namespace KHCN.Domain.Entities;

public class MediaAlbum : BaseEntity
{
    public string Ten { get; set; } = string.Empty;
    public string? MoTa { get; set; }

    public ICollection<MediaItem> MediaItem { get; set; } = new List<MediaItem>();
}

public class MediaItem : BaseEntity
{
    public long? AlbumId { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string FilePath { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public string? Caption { get; set; }
    public long NguoiTaiLenId { get; set; }

    public MediaAlbum? Album { get; set; }
    public User? NguoiTaiLen { get; set; }
}
