-- =====================================================================
-- SEED DATA — DEMO DATA (không phải dữ liệu nghiệp vụ thật)
-- Chạy sau database.sql. Dùng để test hệ thống end-to-end.
-- =====================================================================

USE khcn_system;
SET NAMES utf8mb4;

-- Mật khẩu demo (hash PBKDF2-SHA256 thật, verify qua PasswordHasher.Verify ở AuthService):
--   admin          -> admin123
--   manager.httqt  -> manager123
--   staff.httqt    -> staff123
--   reviewer1      -> reviewer123
--   donvi.chutri   -> user123
INSERT INTO users (username, email, password_hash, ho_ten, phong_ban_id, is_active) VALUES
('admin', 'admin@vr.com.vn', '100000.lPDpW0UI6AFUKQqdYv0eoQ==.bUystnY1vTi3vuMZla/33AqJ3T1tpac9y/7iEJ42nDI=', 'Quản trị hệ thống (DEMO)', 1, 1),
('manager.httqt', 'manager.httqt@vr.com.vn', '100000.SnkDXC0dYQrOyPZwrH46Gw==.DXZD41QeLddrc5bfLd67HXC2TqA2HFREiVSx+mtr0xM=', 'Trưởng Ban HTQT&KHCN (DEMO)', 1, 1),
('staff.httqt', 'staff.httqt@vr.com.vn', '100000.LJqHh8P7qpgJnG93oG4gJw==.jis2MYiptZlb9ltL1svGVjJQdZ+64oz2Q9ITOTegxpM=', 'Chuyên viên Ban HTQT&KHCN (DEMO)', 1, 1),
('reviewer1', 'reviewer1@vr.com.vn', '100000.PN7ZcvY/Xi75ePIiLHXadA==.Zww6YonX+D9EYxBQ1MlP9JUhUi3PW0UEpdSSw+ljaN4=', 'Ủy viên Hội đồng (DEMO)', NULL, 1),
('donvi.chutri', 'chutri@donvi-demo.vn', '100000.qsoGC9lHYYq+Xm7MyJg48Q==.V6KejWByF8w783kV39ExZoE5+ZiUlF3F5Ta3cdxLHHg=', 'Người dùng đơn vị chủ trì (DEMO)', NULL, 1);

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r WHERE u.username='admin' AND r.code='ADMIN';
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r WHERE u.username='manager.httqt' AND r.code='MANAGER';
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r WHERE u.username='staff.httqt' AND r.code='STAFF';
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r WHERE u.username='reviewer1' AND r.code='REVIEWER';
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id FROM users u, roles r WHERE u.username='donvi.chutri' AND r.code='USER';

INSERT INTO to_chuc (ten_to_chuc, dia_chi, nguoi_dai_dien, dien_thoai, email, thuoc_tct) VALUES
('Tổng công ty Đường sắt Việt Nam', '118 Lê Duẩn, Hoàn Kiếm, Hà Nội', 'Phó Tổng Giám đốc', '024.38224089', 'contact@vr.com.vn', 1),
('Viện Khoa học Công nghệ Đường sắt (DEMO)', '132 Lê Duẩn, Hà Nội', 'Viện trưởng (DEMO)', '024.xxxxxxx', 'vien.khcn@demo.vn', 1);

INSERT INTO ca_nhan (ho_ten, nam_sinh, gioi_tinh, hoc_vi, chuc_danh, to_chuc_cong_tac_id, email) VALUES
('Nguyễn Văn A (DEMO)', 1975, 'NAM', 'Tiến sĩ', 'Trưởng phòng nghiên cứu', 2, 'nguyenvana@demo.vn'),
('Trần Thị B (DEMO)', 1980, 'NU', 'Thạc sĩ', 'Nghiên cứu viên', 2, 'tranthib@demo.vn'),
('Lê Văn C (DEMO)', 1970, 'NAM', 'Tiến sĩ', 'Trưởng Ban HTQT&KHCN', 1, 'levanc@demo.vn'),
('Phạm Thị D (DEMO)', 1978, 'NU', 'Tiến sĩ', 'Chuyên gia phản biện', 1, 'phamthid@demo.vn');

-- Nhiệm vụ KHCN demo
INSERT INTO nhiem_vu_khcn (ten_nhiem_vu, loai_nhiem_vu_id, linh_vuc_id, nam_ke_hoach, muc_tieu, noi_dung_chinh, thoi_gian_thang, tong_kinh_phi, don_vi_chu_tri_id, chu_nhiem_id, trang_thai)
SELECT 'Nghiên cứu giải pháp nâng cao an toàn chạy tàu khu vực đèo dốc (DEMO)',
       ln.id, lv.id, 2026,
       'Đề xuất giải pháp kỹ thuật giảm thiểu rủi ro trật bánh tại khu vực đèo dốc',
       'Khảo sát hiện trạng; phân tích nguyên nhân; đề xuất giải pháp; thử nghiệm',
       12, 850000000, 2, 1, 'DANG_THUC_HIEN'
FROM loai_nhiem_vu ln, linh_vuc_nghien_cuu lv
WHERE ln.ma='DE_TAI' AND lv.ma='KET_CAU_HA_TANG';

INSERT INTO nhiem_vu_lich_su_trang_thai (nhiem_vu_id, trang_thai_cu, trang_thai_moi, ghi_chu, thuc_hien_boi)
SELECT nv.id, NULL, 'DE_XUAT', 'Khởi tạo đề xuất (DEMO seed)', u.id
FROM nhiem_vu_khcn nv, users u WHERE nv.ten_nhiem_vu LIKE 'Nghiên cứu giải pháp nâng cao an toàn%' AND u.username='staff.httqt';

INSERT INTO nhiem_vu_lich_su_trang_thai (nhiem_vu_id, trang_thai_cu, trang_thai_moi, ghi_chu, thuc_hien_boi)
SELECT nv.id, 'DE_XUAT', 'DANG_THUC_HIEN', 'Đã ký hợp đồng, chuyển sang thực hiện (DEMO seed)', u.id
FROM nhiem_vu_khcn nv, users u WHERE nv.ten_nhiem_vu LIKE 'Nghiên cứu giải pháp nâng cao an toàn%' AND u.username='manager.httqt';

INSERT INTO nhiem_vu_thanh_vien (nhiem_vu_id, ca_nhan_id, vai_tro_id)
SELECT nv.id, cn.id, vt.id
FROM nhiem_vu_khcn nv, ca_nhan cn, vai_tro_thanh_vien_nhiem_vu vt
WHERE nv.ten_nhiem_vu LIKE 'Nghiên cứu giải pháp nâng cao an toàn%' AND cn.ho_ten='Nguyễn Văn A (DEMO)' AND vt.ma='CHU_NHIEM';

INSERT INTO nhiem_vu_thanh_vien (nhiem_vu_id, ca_nhan_id, vai_tro_id)
SELECT nv.id, cn.id, vt.id
FROM nhiem_vu_khcn nv, ca_nhan cn, vai_tro_thanh_vien_nhiem_vu vt
WHERE nv.ten_nhiem_vu LIKE 'Nghiên cứu giải pháp nâng cao an toàn%' AND cn.ho_ten='Trần Thị B (DEMO)' AND vt.ma='THANH_VIEN_CHINH';

-- Văn bản demo (Quyết định thành lập hội đồng)
INSERT INTO van_ban (nam, so_hieu_van_ban, trich_yeu_van_ban, nguoi_ky, ngay_ban_hanh)
VALUES (2026, '015/QĐ-ĐS', 'Về việc thành lập Hội đồng đánh giá, nghiệm thu nhiệm vụ KHCN cấp Tổng công ty (DEMO)', 'Phó Tổng Giám đốc (DEMO)', '2026-06-15');

INSERT INTO hoi_dong (loai_hoi_dong_id, nhiem_vu_id, quyet_dinh_thanh_lap_id, trang_thai)
SELECT lhd.id, nv.id, vb.id, 'DA_THANH_LAP'
FROM loai_hoi_dong lhd, nhiem_vu_khcn nv, van_ban vb
WHERE lhd.ma='NGHIEM_THU_TCT' AND nv.ten_nhiem_vu LIKE 'Nghiên cứu giải pháp nâng cao an toàn%' AND vb.so_hieu_van_ban='015/QĐ-ĐS';

INSERT INTO hoi_dong_thanh_vien (hoi_dong_id, ca_nhan_id, vai_tro_id)
SELECT hd.id, cn.id, vt.id
FROM hoi_dong hd, ca_nhan cn, vai_tro_hoi_dong vt
WHERE cn.ho_ten='Lê Văn C (DEMO)' AND vt.ma='CHU_TICH'
LIMIT 1;

INSERT INTO hoi_dong_thanh_vien (hoi_dong_id, ca_nhan_id, vai_tro_id)
SELECT hd.id, cn.id, vt.id
FROM hoi_dong hd, ca_nhan cn, vai_tro_hoi_dong vt
WHERE cn.ho_ten='Phạm Thị D (DEMO)' AND vt.ma='UY_VIEN_PHAN_BIEN'
LIMIT 1;
