# Sơ đồ quan hệ dữ liệu (ERD) — Hệ thống Quản lý Nhiệm vụ KHCN

Đã kiểm thử: `database.sql` chạy sạch (0 lỗi) trên MySQL 8.0 — 46 bảng, 80 khóa ngoại.

## Bảng tổng hợp Entity

| Entity | Purpose | PK | Important FK |
|---|---|---|---|
| `users` | Tài khoản đăng nhập hệ thống | id | phong_ban_id → phong_ban |
| `roles` / `permissions` / `role_permissions` / `user_roles` | Phân quyền RBAC | id | — |
| `phong_ban` | Ban/phòng nội bộ TCT | id | — |
| `to_chuc` | Tổ chức (đơn vị chủ trì / phối hợp) | id | — |
| `ca_nhan` | Cá nhân (chủ nhiệm, thành viên, ủy viên hội đồng) | id | user_id → users; to_chuc_cong_tac_id → to_chuc |
| `ly_lich_khoa_hoc` | Lý lịch khoa học (Phụ lục 11A) | id | ca_nhan_id → ca_nhan |
| `van_ban` | Văn bản (6 field nghiệp vụ) | id | — |
| `van_ban_dinh_kem` | File đính kèm của văn bản (1-N) | id | van_ban_id → van_ban |
| `tai_lieu_dinh_kem` | File đính kèm generic (polymorphic entity_type/entity_id) | id | — |
| `loai_nhiem_vu`, `linh_vuc_nghien_cuu`, `loai_hoi_dong`, `vai_tro_hoi_dong`, `vai_tro_thanh_vien_nhiem_vu`, `khoan_muc_chi` | Danh mục dùng chung | id | — |
| `nhiem_vu_khcn` | Nhiệm vụ KHCN (thực thể trung tâm) | id | loai_nhiem_vu_id, linh_vuc_id, don_vi_chu_tri_id → to_chuc, chu_nhiem_id → ca_nhan |
| `nhiem_vu_lich_su_trang_thai` | Lịch sử chuyển trạng thái | id | nhiem_vu_id |
| `nhiem_vu_thanh_vien` | Ban chủ nhiệm (N-N nhiệm_vụ↔cá_nhân) | id | nhiem_vu_id, ca_nhan_id, vai_tro_id |
| `nhiem_vu_to_chuc_phoi_hop` | Đơn vị phối hợp (N-N) | id | nhiem_vu_id, to_chuc_id |
| `nhiem_vu_van_ban` | Văn bản liên quan (N-N, bảng trung gian) | id | nhiem_vu_id, van_ban_id |
| `de_xuat_nhiem_vu` | Phiếu đề xuất (Phụ lục 01) | id | nhiem_vu_id, don_vi_de_xuat_id |
| `danh_muc_nhiem_vu` / `danh_muc_nhiem_vu_item` | Danh mục theo năm/chuyên ngành (N-N với nhiệm vụ) | id | quyet_dinh_phe_duyet_id → van_ban |
| `thuyet_minh_nhiem_vu` | Thuyết minh 09A/09B/09C (1-1 với nhiệm vụ) | id | nhiem_vu_id (unique) |
| `noi_dung_cong_viec` | Nội dung công việc/tiến độ (1-N) | id | thuyet_minh_id |
| `du_toan_khoan_chi` | Dự toán kinh phí theo khoản chi (1-N) | id | thuyet_minh_id, khoan_muc_chi_id |
| `ho_so_dang_ky_tuyen_chon` | Hồ sơ đăng ký tuyển chọn (1-N nhiệm vụ, nhiều tổ chức đăng ký) | id | nhiem_vu_id, to_chuc_dang_ky_id, ca_nhan_dang_ky_id, thuyet_minh_id |
| `nang_luc_to_chuc` | Tóm tắt hoạt động KHCN tổ chức (Phụ lục 10, 1-1 hồ sơ) | id | ho_so_id |
| `hoi_dong` | Hội đồng KHCN (5 loại) | id | loai_hoi_dong_id, nhiem_vu_id, quyet_dinh_thanh_lap_id → van_ban |
| `hoi_dong_thanh_vien` | Thành viên hội đồng (N-N) | id | hoi_dong_id, ca_nhan_id, vai_tro_id |
| `phan_cong_phan_bien` | Phân công phản biện (Phụ lục 14) | id | hoi_dong_id, ho_so_id, phan_bien_1/2_id |
| `phieu_nhan_xet` | Phiếu nhận xét (Phụ lục 15, 28) | id | hoi_dong_id, ho_so_id/nhiem_vu_id, ca_nhan_id |
| `phieu_cham_diem` | Phiếu chấm điểm (Phụ lục 04, 16, 29) | id | hoi_dong_id, ho_so_id/nhiem_vu_id/de_xuat_id, ca_nhan_id |
| `bien_ban_kiem_phieu` | Biên bản kiểm phiếu (Phụ lục 05, 17, 30) | id | hoi_dong_id, van_ban_id |
| `bien_ban_hop` | Biên bản họp (generic theo loai_bien_ban) | id | hoi_dong_id, nhiem_vu_id, van_ban_id |
| `hop_dong_khcn` | Hợp đồng thực hiện nhiệm vụ (1-1 nhiệm vụ) | id | nhiem_vu_id (unique), ben_b_to_chuc_id → to_chuc, van_ban_id |
| `phu_luc_hop_dong` | Phụ lục hợp đồng (gia hạn, điều chỉnh — 1-N) | id | hop_dong_id, van_ban_id |
| `bao_cao` | Báo cáo (tổng kết/tóm tắt/giữa kỳ/định kỳ ứng dụng) | id | nhiem_vu_id |
| `ket_qua_nghien_cuu` | Kết quả nghiên cứu | id | nhiem_vu_id |
| `chuyen_giao_ket_qua` | Chuyển giao kết quả (Phụ lục 38A/38B) | id | ket_qua_id, to_chuc_nhan_id, van_ban_id |
| `tai_san_nhiem_vu` | Tài sản hình thành/mua sắm | id | nhiem_vu_id, van_ban_xu_ly_id |
| `xu_ly_khong_hoan_thanh` | Xử lý nhiệm vụ không hoàn thành (Chương V) | id | nhiem_vu_id, hoi_dong_diem_dung_id, quyet_dinh_dinh_chi_id |
| `thanh_ly_hop_dong` | Thanh lý hợp đồng (Phụ lục 37A/37B, 1-1 hợp đồng) | id | hop_dong_id (unique), van_ban_id |
| `audit_log` | Nhật ký thao tác | id | thuc_hien_boi → users |

## Cardinality chính

- `to_chuc` (1) —— (N) `nhiem_vu_khcn` [đơn vị chủ trì]
- `ca_nhan` (1) —— (N) `nhiem_vu_khcn` [chủ nhiệm]
- `nhiem_vu_khcn` (1) —— (N) `nhiem_vu_thanh_vien` —— (N) (1) `ca_nhan`  *(N-N qua bảng trung gian)*
- `nhiem_vu_khcn` (1) —— (N) `nhiem_vu_to_chuc_phoi_hop` —— (N) (1) `to_chuc`  *(N-N)*
- `nhiem_vu_khcn` (1) —— (N) `nhiem_vu_van_ban` —— (N) (1) `van_ban`  *(N-N, 1 QĐ có thể áp dụng nhiều nhiệm vụ)*
- `nhiem_vu_khcn` (1) —— (1) `thuyet_minh_nhiem_vu` —— (1) —— (N) `du_toan_khoan_chi`, `noi_dung_cong_viec`
- `nhiem_vu_khcn` (1) —— (N) `ho_so_dang_ky_tuyen_chon` *(nhiều tổ chức cạnh tranh tuyển chọn 1 nhiệm vụ)*
- `nhiem_vu_khcn` (1) —— (1) `hop_dong_khcn` —— (1) —— (N) `phu_luc_hop_dong`; `hop_dong_khcn` (1) —— (1) `thanh_ly_hop_dong`
- `hoi_dong` (1) —— (N) `hoi_dong_thanh_vien` —— (N) (1) `ca_nhan` *(N-N)*
- `hoi_dong` (1) —— (N) `phieu_cham_diem`, `phieu_nhan_xet`, `bien_ban_kiem_phieu`, `bien_ban_hop`
- `van_ban` (1) —— (N) `van_ban_dinh_kem` *(1 văn bản nhiều file đính kèm — không lưu VanBanIds dạng chuỗi)*
- `nhiem_vu_khcn` (1) —— (N) `bao_cao`, `ket_qua_nghien_cuu`, `tai_san_nhiem_vu`, `xu_ly_khong_hoan_thanh`, `nhiem_vu_lich_su_trang_thai`

## Mermaid ERD (rút gọn — nhóm lõi)

```mermaid
erDiagram
    TO_CHUC ||--o{ NHIEM_VU_KHCN : "chu_tri"
    CA_NHAN ||--o{ NHIEM_VU_KHCN : "chu_nhiem"
    NHIEM_VU_KHCN ||--o{ NHIEM_VU_THANH_VIEN : "co"
    CA_NHAN ||--o{ NHIEM_VU_THANH_VIEN : "tham_gia"
    NHIEM_VU_KHCN ||--o{ NHIEM_VU_TO_CHUC_PHOI_HOP : "co"
    TO_CHUC ||--o{ NHIEM_VU_TO_CHUC_PHOI_HOP : "phoi_hop"
    NHIEM_VU_KHCN ||--o{ NHIEM_VU_VAN_BAN : "co"
    VAN_BAN ||--o{ NHIEM_VU_VAN_BAN : "ap_dung"
    VAN_BAN ||--o{ VAN_BAN_DINH_KEM : "dinh_kem"
    NHIEM_VU_KHCN ||--o| THUYET_MINH_NHIEM_VU : "co"
    THUYET_MINH_NHIEM_VU ||--o{ DU_TOAN_KHOAN_CHI : "co"
    THUYET_MINH_NHIEM_VU ||--o{ NOI_DUNG_CONG_VIEC : "co"
    NHIEM_VU_KHCN ||--o{ HO_SO_DANG_KY_TUYEN_CHON : "nhan"
    NHIEM_VU_KHCN ||--o| HOP_DONG_KHCN : "ky"
    HOP_DONG_KHCN ||--o{ PHU_LUC_HOP_DONG : "co"
    HOP_DONG_KHCN ||--o| THANH_LY_HOP_DONG : "ket_thuc_bang"
    NHIEM_VU_KHCN ||--o{ HOI_DONG : "danh_gia_boi"
    HOI_DONG ||--o{ HOI_DONG_THANH_VIEN : "gom"
    CA_NHAN ||--o{ HOI_DONG_THANH_VIEN : "la"
    HOI_DONG ||--o{ PHIEU_CHAM_DIEM : "tao"
    HOI_DONG ||--o{ BIEN_BAN_HOP : "tao"
    NHIEM_VU_KHCN ||--o{ BAO_CAO : "co"
    NHIEM_VU_KHCN ||--o{ KET_QUA_NGHIEN_CUU : "tao_ra"
    NHIEM_VU_KHCN ||--o{ XU_LY_KHONG_HOAN_THANH : "co_the_co"
```

## Ghi chú thiết kế

- Toàn bộ N-N (thành viên, phối hợp, văn bản, hội đồng-thành viên) đều có bảng trung gian — không lưu chuỗi ID.
- `van_ban` chỉ giữ đúng 6 field nghiệp vụ theo yêu cầu; nội dung nghiệp vụ chi tiết (điểm số, danh sách thành viên, bảng kinh phí...) nằm ở entity con riêng, tránh nhồi JSON tùy tiện (chỉ 1 cột JSON `chi_tiet_diem_json` ở `phieu_cham_diem` cho các tiêu chí điểm phụ, mang tính mô tả bổ sung — dữ liệu điểm tổng vẫn ở cột quan hệ).
- `bien_ban_hop` và `phieu_cham_diem`/`phieu_nhan_xet` dùng chung schema cho nhiều loại phụ lục (khác nhau bằng cột phân loại) để tránh tạo hàng chục bảng gần như giống hệt nhau cho từng số phụ lục — vẫn giữ đủ quan hệ khóa ngoại.
- `DeleteBehavior`: quan hệ nghiệp vụ cốt lõi (to_chuc, ca_nhan tham chiếu từ nhiều nơi) dùng `RESTRICT`; quan hệ con sở hữu chặt (vd nhiem_vu → ho_so, hoi_dong → phieu_cham_diem) dùng `CASCADE`; quan hệ tham chiếu văn bản dùng `SET NULL`. Không dùng cascade nguy hiểm xóa dây chuyền dữ liệu nghiệp vụ chính (`nhiem_vu_khcn` không bị xóa cứng — dùng `is_deleted`).
