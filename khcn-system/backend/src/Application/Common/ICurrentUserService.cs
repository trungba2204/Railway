namespace KHCN.Application.Common;

public interface ICurrentUserService
{
    long? UserId { get; }
    string? IpAddress { get; }
}
