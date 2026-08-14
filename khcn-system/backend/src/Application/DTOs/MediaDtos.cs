namespace KHCN.Application.DTOs;

public class MediaItemDto
{
    public long Id { get; set; }
    public long? AlbumId { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public string? Caption { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class MediaAlbumListDto
{
    public long Id { get; set; }
    public string Ten { get; set; } = string.Empty;
    public string? MoTa { get; set; }
    public int SoAnh { get; set; }
    public long? CoverItemId { get; set; }
    public string? CoverFileName { get; set; }
}

public class MediaAlbumDto : MediaAlbumListDto
{
    public List<MediaItemDto> Items { get; set; } = new();
}
