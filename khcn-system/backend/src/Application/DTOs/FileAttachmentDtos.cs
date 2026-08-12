namespace KHCN.Application.DTOs;

public class FileAttachmentDto
{
    public long Id { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class FileUploadResultDto
{
    public long Id { get; set; }
    public string FileName { get; set; } = string.Empty;
}

public class FileDownloadInfo
{
    public string FullPath { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
}
