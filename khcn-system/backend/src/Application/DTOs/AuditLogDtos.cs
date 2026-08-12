namespace KHCN.Application.DTOs;

public class AuditLogEntryDto
{
    public long Id { get; set; }
    public string HanhDong { get; set; } = string.Empty;
    public string? GiaTriCu { get; set; }
    public string? GiaTriMoi { get; set; }
    public long? ThucHienBoi { get; set; }
    public string? DiaChiIp { get; set; }
    public DateTime ThucHienLuc { get; set; }
}
