using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using KHCN.Domain.Entities;
using KHCN.Application.Common;

namespace KHCN.Infrastructure.Data;

public class KhcnDbContext : DbContext
{
    private readonly ICurrentUserService? _currentUserService;

    private static readonly HashSet<Type> AuditedEntityTypes = new()
    {
        typeof(NhiemVuKhcn),
        typeof(HoiDong),
        typeof(HoiDongThanhVien),
        typeof(PhieuChamDiem),
        typeof(BaoCao),
        typeof(HopDongKhcn),
        typeof(DeXuatNhiemVu),
        typeof(BaiViet),
        typeof(VanBan),
        typeof(SuKien),
        typeof(CauHoiChinhSach),
    };

    public KhcnDbContext(DbContextOptions<KhcnDbContext> options) : base(options) { }

    public KhcnDbContext(DbContextOptions<KhcnDbContext> options, ICurrentUserService currentUserService)
        : base(options)
    {
        _currentUserService = currentUserService;
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<PhongBan> PhongBan => Set<PhongBan>();
    public DbSet<ToChuc> ToChuc => Set<ToChuc>();
    public DbSet<CaNhan> CaNhan => Set<CaNhan>();
    public DbSet<LyLichKhoaHoc> LyLichKhoaHoc => Set<LyLichKhoaHoc>();
    public DbSet<VanBan> VanBan => Set<VanBan>();
    public DbSet<VanBanDinhKem> VanBanDinhKem => Set<VanBanDinhKem>();
    public DbSet<TaiLieuDinhKem> TaiLieuDinhKem => Set<TaiLieuDinhKem>();
    public DbSet<NhiemVuKhcn> NhiemVuKhcn => Set<NhiemVuKhcn>();
    public DbSet<LoaiNhiemVu> LoaiNhiemVu => Set<LoaiNhiemVu>();
    public DbSet<LinhVucNghienCuu> LinhVucNghienCuu => Set<LinhVucNghienCuu>();
    public DbSet<NhiemVuLichSuTrangThai> NhiemVuLichSuTrangThai => Set<NhiemVuLichSuTrangThai>();
    public DbSet<NhiemVuThanhVien> NhiemVuThanhVien => Set<NhiemVuThanhVien>();
    public DbSet<NhiemVuToChucPhoiHop> NhiemVuToChucPhoiHop => Set<NhiemVuToChucPhoiHop>();
    public DbSet<NhiemVuVanBan> NhiemVuVanBan => Set<NhiemVuVanBan>();
    public DbSet<VaiTroThanhVienNhiemVu> VaiTroThanhVienNhiemVu => Set<VaiTroThanhVienNhiemVu>();
    public DbSet<DeXuatNhiemVu> DeXuatNhiemVu => Set<DeXuatNhiemVu>();
    public DbSet<DanhMucNhiemVu> DanhMucNhiemVu => Set<DanhMucNhiemVu>();
    public DbSet<DanhMucNhiemVuItem> DanhMucNhiemVuItem => Set<DanhMucNhiemVuItem>();
    public DbSet<ThuyetMinhNhiemVu> ThuyetMinhNhiemVu => Set<ThuyetMinhNhiemVu>();
    public DbSet<NoiDungCongViec> NoiDungCongViec => Set<NoiDungCongViec>();
    public DbSet<KhoanMucChi> KhoanMucChi => Set<KhoanMucChi>();
    public DbSet<DuToanKhoanChi> DuToanKhoanChi => Set<DuToanKhoanChi>();
    public DbSet<HoSoDangKyTuyenChon> HoSoDangKyTuyenChon => Set<HoSoDangKyTuyenChon>();
    public DbSet<NangLucToChuc> NangLucToChuc => Set<NangLucToChuc>();
    public DbSet<HoiDong> HoiDong => Set<HoiDong>();
    public DbSet<LoaiHoiDong> LoaiHoiDong => Set<LoaiHoiDong>();
    public DbSet<HoiDongThanhVien> HoiDongThanhVien => Set<HoiDongThanhVien>();
    public DbSet<VaiTroHoiDong> VaiTroHoiDong => Set<VaiTroHoiDong>();
    public DbSet<PhanCongPhanBien> PhanCongPhanBien => Set<PhanCongPhanBien>();
    public DbSet<PhieuNhanXet> PhieuNhanXet => Set<PhieuNhanXet>();
    public DbSet<PhieuChamDiem> PhieuChamDiem => Set<PhieuChamDiem>();
    public DbSet<BienBanKiemPhieu> BienBanKiemPhieu => Set<BienBanKiemPhieu>();
    public DbSet<BienBanHop> BienBanHop => Set<BienBanHop>();
    public DbSet<HopDongKhcn> HopDongKhcn => Set<HopDongKhcn>();
    public DbSet<PhuLucHopDong> PhuLucHopDong => Set<PhuLucHopDong>();
    public DbSet<BaoCao> BaoCao => Set<BaoCao>();
    public DbSet<KetQuaNghienCuu> KetQuaNghienCuu => Set<KetQuaNghienCuu>();
    public DbSet<ChuatGiaoKetQua> ChuatGiaoKetQua => Set<ChuatGiaoKetQua>();
    public DbSet<TaiSanNhiemVu> TaiSanNhiemVu => Set<TaiSanNhiemVu>();
    public DbSet<XuLyKhongHoanThanh> XuLyKhongHoanThanh => Set<XuLyKhongHoanThanh>();
    public DbSet<ThanhLyHopDong> ThanhLyHopDong => Set<ThanhLyHopDong>();
    public DbSet<AuditLog> AuditLog => Set<AuditLog>();
    public DbSet<BaiViet> BaiViet => Set<BaiViet>();
    public DbSet<DanhMucBaiViet> DanhMucBaiViet => Set<DanhMucBaiViet>();
    public DbSet<SuKien> SuKien => Set<SuKien>();
    public DbSet<CauHoiChinhSach> CauHoiChinhSach => Set<CauHoiChinhSach>();
    public DbSet<CauTraLoiChinhSach> CauTraLoiChinhSach => Set<CauTraLoiChinhSach>();
    public DbSet<DangUy> DangUy => Set<DangUy>();
    public DbSet<ChiBo> ChiBo => Set<ChiBo>();
    public DbSet<ChiBoThanhVien> ChiBoThanhVien => Set<ChiBoThanhVien>();
    public DbSet<MediaAlbum> MediaAlbum => Set<MediaAlbum>();
    public DbSet<MediaItem> MediaItem => Set<MediaItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Bảng trung gian (junction table) dùng composite primary key, không có cột id riêng.
        modelBuilder.Entity<UserRole>().HasKey(ur => new { ur.UserId, ur.RoleId });
        modelBuilder.Entity<RolePermission>().HasKey(rp => new { rp.RoleId, rp.PermissionId });

        // AuditLog.ThucHienBoi (long?) là cột FK thật; AuditLog.ThucHienBy chỉ là navigation
        // tiện dùng, không có property FK riêng nên phải khai báo rõ để tránh EF tự sinh
        // shadow FK "ThucHienById" không tồn tại trong schema.
        modelBuilder.Entity<AuditLog>()
            .HasOne(a => a.ThucHienBy)
            .WithMany()
            .HasForeignKey(a => a.ThucHienBoi)
            .OnDelete(DeleteBehavior.NoAction);

        // database.sql dùng snake_case cho toàn bộ table/column/key/index name,
        // trong khi EF Core mặc định dùng tên PascalCase của entity/property.
        // Áp dụng convention chuyển đổi tự động để khớp đúng schema thật.
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            entity.SetTableName(ToSnakeCase(entity.GetTableName()!));

            foreach (var property in entity.GetProperties())
                property.SetColumnName(ToSnakeCase(property.Name));

            foreach (var key in entity.GetKeys())
            {
                var name = key.GetName();
                if (name != null)
                    key.SetName(ToSnakeCase(name));
            }

            foreach (var foreignKey in entity.GetForeignKeys())
            {
                var name = foreignKey.GetConstraintName();
                if (name != null)
                    foreignKey.SetConstraintName(ToSnakeCase(name));
            }

            foreach (var index in entity.GetIndexes())
            {
                var name = index.GetDatabaseName();
                if (name != null)
                    index.SetDatabaseName(ToSnakeCase(name));
            }
        }

        // ChuatGiaoKetQua là lỗi chính tả có sẵn trong entity (đúng ra là ChuyenGiaoKetQua),
        // trong khi database.sql dùng tên đúng chính tả "chuyen_giao_ket_qua".
        modelBuilder.Entity<ChuatGiaoKetQua>().ToTable("chuyen_giao_ket_qua");

        // Self-referencing FK -- explicit to avoid EF Core's ambiguous
        // cascade-path detection on a nullable self-relationship.
        modelBuilder.Entity<PhongBan>()
            .HasOne(p => p.ParentPhongBan)
            .WithMany(p => p.ChildPhongBan)
            .HasForeignKey(p => p.ParentPhongBanId)
            .OnDelete(DeleteBehavior.Restrict);
    }

    private static string ToSnakeCase(string input)
    {
        return string.Concat(input.Select((ch, i) =>
            i > 0 && char.IsUpper(ch) ? "_" + char.ToLowerInvariant(ch) : char.ToLowerInvariant(ch).ToString()));
    }

    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var pendingAudits = CaptureAuditEntries();
        var result = await base.SaveChangesAsync(cancellationToken);
        await PersistAuditEntriesAsync(pendingAudits, cancellationToken);
        return result;
    }

    private List<PendingAuditEntry> CaptureAuditEntries()
    {
        var now = DateTime.UtcNow;
        var userId = _currentUserService?.UserId;
        var pending = new List<PendingAuditEntry>();

        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = now;
                entry.Entity.UpdatedAt = now;
                entry.Entity.CreatedBy = userId;
                entry.Entity.UpdatedBy = userId;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = now;
                entry.Entity.UpdatedBy = userId;
                entry.Property(nameof(BaseEntity.CreatedAt)).IsModified = false;
                entry.Property(nameof(BaseEntity.CreatedBy)).IsModified = false;
            }

            if (entry.State is EntityState.Detached or EntityState.Unchanged)
                continue;

            if (!AuditedEntityTypes.Contains(entry.Entity.GetType()))
                continue;

            var action = entry.State switch
            {
                EntityState.Added => "CREATE",
                EntityState.Modified => "UPDATE",
                EntityState.Deleted => "DELETE",
                _ => null
            };

            if (action == null)
                continue;

            var oldValues = new Dictionary<string, object?>();
            var newValues = new Dictionary<string, object?>();

            foreach (var property in entry.Properties)
            {
                var name = property.Metadata.Name;

                if (entry.State == EntityState.Modified && !property.IsModified)
                    continue;

                if (entry.State != EntityState.Added)
                    oldValues[name] = property.OriginalValue;

                if (entry.State != EntityState.Deleted)
                    newValues[name] = property.CurrentValue;
            }

            pending.Add(new PendingAuditEntry
            {
                Entry = entry,
                EntityTypeName = entry.Entity.GetType().Name,
                Action = action,
                OldValues = oldValues,
                NewValues = newValues,
            });
        }

        return pending;
    }

    private async Task PersistAuditEntriesAsync(List<PendingAuditEntry> pending, CancellationToken cancellationToken)
    {
        if (pending.Count == 0)
            return;

        var now = DateTime.UtcNow;
        var userId = _currentUserService?.UserId;
        var ip = _currentUserService?.IpAddress;

        foreach (var item in pending)
        {
            if (item.Action == "CREATE")
                item.NewValues["Id"] = item.Entry.Property("Id").CurrentValue;

            var entityId = item.Entry.Property("Id").CurrentValue as long? ?? 0L;

            AuditLog.Add(new AuditLog
            {
                EntityType = item.EntityTypeName,
                EntityId = entityId,
                HanhDong = item.Action,
                GiaTriCu = item.OldValues.Count > 0 ? JsonSerializer.Serialize(item.OldValues) : null,
                GiaTriMoi = item.NewValues.Count > 0 ? JsonSerializer.Serialize(item.NewValues) : null,
                ThucHienBoi = userId,
                DiaChiIp = ip,
                ThucHienLuc = now,
                CreatedAt = now,
                UpdatedAt = now,
            });
        }

        await base.SaveChangesAsync(cancellationToken);
    }

    private class PendingAuditEntry
    {
        public EntityEntry Entry { get; set; } = null!;
        public string EntityTypeName { get; set; } = string.Empty;
        public string Action { get; set; } = string.Empty;
        public Dictionary<string, object?> OldValues { get; set; } = new();
        public Dictionary<string, object?> NewValues { get; set; } = new();
    }
}
