using KHCN.Application.Common;
using KHCN.Application.Services.Interfaces;
using KHCN.Api.Services;
using KHCN.Infrastructure.Services;

namespace KHCN.Api.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        services.AddHttpContextAccessor();
        services.AddScoped<ICurrentUserService, CurrentUserService>();

        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<INhiemVuService, NhiemVuService>();
        services.AddScoped<IHoiDongService, HoiDongService>();
        services.AddScoped<IPhieuChamDiemService, PhieuChamDiemService>();
        services.AddScoped<IBaoCaoService, BaoCaoService>();
        services.AddScoped<ICaNhanService, CaNhanService>();
        services.AddScoped<IFileAttachmentService, FileAttachmentService>();
        services.AddScoped<IAuditLogService, AuditLogService>();
        services.AddScoped<IBaiVietService, BaiVietService>();
        services.AddScoped<IVanBanService, VanBanService>();
        services.AddScoped<ISuKienService, SuKienService>();
        services.AddScoped<ICauHoiChinhSachService, CauHoiChinhSachService>();
        services.AddScoped<IUserManagementService, UserManagementService>();
        services.AddScoped<IPhongBanService, PhongBanService>();
        services.AddScoped<IPartyCellService, PartyCellService>();
        services.AddScoped<ISearchService, SearchService>();
        services.AddScoped<IMediaService, MediaService>();

        return services;
    }
}
