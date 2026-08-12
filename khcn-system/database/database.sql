-- =====================================================================
-- Hệ thống Quản lý Nhiệm vụ Khoa học và Công nghệ - TCT Đường sắt VN
-- database.sql — chạy toàn bộ từ đầu đến cuối trên MySQL 8
-- Charset: utf8mb4 | Engine: InnoDB | Naming: snake_case
-- =====================================================================

DROP DATABASE IF EXISTS khcn_system;
CREATE DATABASE khcn_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE khcn_system;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================================
-- 1. AUTH & PHÂN QUYỀN (technical, bổ sung hệ thống)
-- =====================================================================

CREATE TABLE roles (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code            VARCHAR(50)  NOT NULL,
    name            VARCHAR(150) NOT NULL,
    description     VARCHAR(500) NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_roles_code (code)
) ENGINE=InnoDB;

CREATE TABLE permissions (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code            VARCHAR(100) NOT NULL,
    name            VARCHAR(200) NOT NULL,
    module          VARCHAR(100) NOT NULL,
    UNIQUE KEY uq_permissions_code (code)
) ENGINE=InnoDB;

CREATE TABLE role_permissions (
    role_id         BIGINT UNSIGNED NOT NULL,
    permission_id   BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    CONSTRAINT fk_rp_permission FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Ban/Phòng nội bộ TCT (Ban HTQT&KHCN, TCKT, KHKD, KHĐT, QTCN, Kiểm soát nội bộ, Văn phòng, Ban chuyên ngành...)
CREATE TABLE phong_ban (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ma_phong_ban    VARCHAR(20)  NOT NULL,
    ten_phong_ban   VARCHAR(200) NOT NULL,
    mo_ta           VARCHAR(500) NULL,
    is_deleted      TINYINT(1) NOT NULL DEFAULT 0,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_by         BIGINT UNSIGNED NULL,
    UNIQUE KEY uq_phong_ban_ma (ma_phong_ban)
) ENGINE=InnoDB;

CREATE TABLE users (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username            VARCHAR(100) NOT NULL,
    email               VARCHAR(255) NOT NULL,
    password_hash       VARCHAR(255) NOT NULL,
    ho_ten              VARCHAR(200) NOT NULL,
    hoc_ham_hoc_vi       VARCHAR(200) NULL,
    dien_thoai          VARCHAR(50)  NULL,
    phong_ban_id        BIGINT UNSIGNED NULL,
    is_active           TINYINT(1) NOT NULL DEFAULT 1,
    is_deleted          TINYINT(1) NOT NULL DEFAULT 0,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by          BIGINT UNSIGNED NULL,
    UNIQUE KEY uq_users_username (username),
    UNIQUE KEY uq_users_email (email),
    CONSTRAINT fk_users_phong_ban FOREIGN KEY (phong_ban_id) REFERENCES phong_ban(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE user_roles (
    user_id         BIGINT UNSIGNED NOT NULL,
    role_id         BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE refresh_tokens (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NOT NULL,
    token_hash      VARCHAR(255) NOT NULL,
    expires_at      DATETIME NOT NULL,
    revoked_at      DATETIME NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    KEY idx_rt_user (user_id)
) ENGINE=InnoDB;

-- =====================================================================
-- 2. DANH MỤC DÙNG CHUNG (lookups) [PDF]
-- =====================================================================

CREATE TABLE loai_nhiem_vu (
    id              TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ma              VARCHAR(30) NOT NULL,
    ten             VARCHAR(200) NOT NULL,
    UNIQUE KEY uq_loai_nhiem_vu_ma (ma)
) ENGINE=InnoDB;
-- Seed: DE_TAI, DE_AN, DU_AN_SXTN

CREATE TABLE linh_vuc_nghien_cuu (
    id              TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ma              VARCHAR(30) NOT NULL,
    ten             VARCHAR(200) NOT NULL,
    UNIQUE KEY uq_linh_vuc_ma (ma)
) ENGINE=InnoDB;
-- Seed: QUAN_LY_VAN_TAI, KET_CAU_HA_TANG, CONG_NGHE_THONG_TIN, CO_KHI, MOI_TRUONG

CREATE TABLE loai_hoi_dong (
    id              TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ma              VARCHAR(50) NOT NULL,
    ten             VARCHAR(255) NOT NULL,
    so_luong_toi_thieu TINYINT UNSIGNED NOT NULL,
    so_luong_toi_da    TINYINT UNSIGNED NOT NULL,
    UNIQUE KEY uq_loai_hoi_dong_ma (ma)
) ENGINE=InnoDB;
-- Seed 5 loại theo Điều 3

CREATE TABLE vai_tro_hoi_dong (
    id              TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ma              VARCHAR(30) NOT NULL,
    ten             VARCHAR(100) NOT NULL,
    UNIQUE KEY uq_vai_tro_hd_ma (ma)
) ENGINE=InnoDB;
-- Seed: CHU_TICH, PHO_CHU_TICH, UY_VIEN_PHAN_BIEN, UY_VIEN, UY_VIEN_THU_KY, THU_KY_HANH_CHINH, THU_KY_KHOA_HOC, DAI_BIEU

CREATE TABLE vai_tro_thanh_vien_nhiem_vu (
    id              TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ma              VARCHAR(30) NOT NULL,
    ten             VARCHAR(100) NOT NULL,
    UNIQUE KEY uq_vai_tro_nv_ma (ma)
) ENGINE=InnoDB;
-- Seed: CHU_NHIEM, THANH_VIEN_CHINH, THU_KY_KHOA_HOC, THANH_VIEN, KTV_HO_TRO

-- =====================================================================
-- 3. TỔ CHỨC / CÁ NHÂN [PDF]
-- =====================================================================

CREATE TABLE to_chuc (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ten_to_chuc     VARCHAR(300) NOT NULL,
    dia_chi         VARCHAR(500) NULL,
    nguoi_dai_dien  VARCHAR(200) NULL,
    dien_thoai      VARCHAR(50)  NULL,
    fax             VARCHAR(50)  NULL,
    email           VARCHAR(255) NULL,
    so_tai_khoan    VARCHAR(100) NULL,
    thuoc_tct       TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Thuộc TCT ĐSVN hay đơn vị ngoài',
    is_deleted      TINYINT(1) NOT NULL DEFAULT 0,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by      BIGINT UNSIGNED NULL,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by      BIGINT UNSIGNED NULL
) ENGINE=InnoDB;

-- Cá nhân (chủ nhiệm / thành viên) — có thể ánh xạ tới 1 user nếu là người trong TCT
CREATE TABLE ca_nhan (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT UNSIGNED NULL,
    ho_ten          VARCHAR(200) NOT NULL,
    nam_sinh        SMALLINT NULL,
    gioi_tinh       ENUM('NAM','NU') NULL,
    hoc_ham         VARCHAR(100) NULL,
    hoc_vi          VARCHAR(100) NULL,
    chuc_danh       VARCHAR(150) NULL,
    dien_thoai      VARCHAR(50) NULL,
    email           VARCHAR(255) NULL,
    dia_chi_co_quan VARCHAR(500) NULL,
    dia_chi_nha_rieng VARCHAR(500) NULL,
    to_chuc_cong_tac_id BIGINT UNSIGNED NULL,
    is_deleted      TINYINT(1) NOT NULL DEFAULT 0,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_by         BIGINT UNSIGNED NULL,
    CONSTRAINT fk_ca_nhan_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_ca_nhan_to_chuc FOREIGN KEY (to_chuc_cong_tac_id) REFERENCES to_chuc(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE ly_lich_khoa_hoc (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ca_nhan_id      BIGINT UNSIGNED NOT NULL,
    qua_trinh_dao_tao   TEXT NULL,
    qua_trinh_cong_tac  TEXT NULL,
    cong_trinh_cong_bo  TEXT NULL,
    nhiem_vu_da_chu_tri TEXT NULL,
    giai_thuong         TEXT NULL,
    file_dinh_kem_id     BIGINT UNSIGNED NULL,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_llkh_ca_nhan FOREIGN KEY (ca_nhan_id) REFERENCES ca_nhan(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================================
-- 4. VĂN BẢN (VanBan) — CHỈ 6 FIELD NGHIỆP VỤ theo yêu cầu hệ thống
-- =====================================================================

CREATE TABLE van_ban (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nam                 SMALLINT NOT NULL,
    so_hieu_van_ban     VARCHAR(100) NOT NULL,
    trich_yeu_van_ban   VARCHAR(1000) NOT NULL,
    nguoi_ky            VARCHAR(200) NOT NULL,
    ngay_ban_hanh       DATE NOT NULL,
    is_deleted          TINYINT(1) NOT NULL DEFAULT 0,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by          BIGINT UNSIGNED NULL,
    UNIQUE KEY uq_van_ban_so_hieu_nam (so_hieu_van_ban, nam),
    KEY idx_van_ban_ngay_ban_hanh (ngay_ban_hanh)
) ENGINE=InnoDB;

-- VanBanDinhKem: 1 văn bản có N file đính kèm
CREATE TABLE van_ban_dinh_kem (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    van_ban_id      BIGINT UNSIGNED NOT NULL,
    file_name       VARCHAR(500) NOT NULL,
    file_path       VARCHAR(1000) NOT NULL,
    content_type    VARCHAR(150) NOT NULL,
    file_size       BIGINT UNSIGNED NOT NULL,
    is_deleted      TINYINT(1) NOT NULL DEFAULT 0,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by      BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    CONSTRAINT fk_vbdk_van_ban FOREIGN KEY (van_ban_id) REFERENCES van_ban(id) ON DELETE CASCADE,
    KEY idx_vbdk_van_ban (van_ban_id)
) ENGINE=InnoDB;

-- Generic file attachment cho các entity nghiệp vụ khác (hồ sơ, báo cáo, thuyết minh...)
CREATE TABLE tai_lieu_dinh_kem (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    entity_type     VARCHAR(100) NOT NULL COMMENT 'Ten bang nghiep vu, vd: nhiem_vu_khcn, ho_so_dang_ky, bao_cao',
    entity_id       BIGINT UNSIGNED NOT NULL,
    file_name       VARCHAR(500) NOT NULL,
    file_path       VARCHAR(1000) NOT NULL,
    content_type    VARCHAR(150) NOT NULL,
    file_size       BIGINT UNSIGNED NOT NULL,
    is_deleted      TINYINT(1) NOT NULL DEFAULT 0,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by      BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    KEY idx_tldk_entity (entity_type, entity_id)
) ENGINE=InnoDB;

-- =====================================================================
-- 5. NHIỆM VỤ KHCN — thực thể trung tâm
-- =====================================================================

CREATE TABLE nhiem_vu_khcn (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ma_nhiem_vu         VARCHAR(50) NULL COMMENT 'Ma so do TCT cap khi cong nhan',
    ten_nhiem_vu        VARCHAR(1000) NOT NULL,
    loai_nhiem_vu_id    TINYINT UNSIGNED NOT NULL,
    linh_vuc_id         TINYINT UNSIGNED NOT NULL,
    nam_ke_hoach        SMALLINT NOT NULL,
    muc_tieu            TEXT NULL,
    noi_dung_chinh      TEXT NULL,
    tinh_cap_thiet      TEXT NULL,
    thoi_gian_thang     SMALLINT NULL,
    ngay_bat_dau        DATE NULL,
    ngay_ket_thuc       DATE NULL,
    tong_kinh_phi       DECIMAL(18,2) NULL,
    dia_chi_ap_dung     VARCHAR(1000) NULL,
    don_vi_chu_tri_id   BIGINT UNSIGNED NULL,
    chu_nhiem_id        BIGINT UNSIGNED NULL,
    trang_thai          VARCHAR(50) NOT NULL DEFAULT 'DE_XUAT'
        COMMENT 'DE_XUAT,DUA_VAO_DANH_MUC,DANG_TUYEN_CHON,DA_TRUNG_TUYEN,DA_KY_HOP_DONG,DANG_THUC_HIEN,CHO_NGHIEM_THU_CO_SO,DA_NGHIEM_THU_CO_SO,CHO_NGHIEM_THU_TCT,DA_NGHIEM_THU_TCT,DA_CONG_NHAN_KET_QUA,DA_THANH_LY_HOP_DONG,HOAN_THANH,DINH_CHI_TAM_DUNG,KHONG_HOAN_THANH_KHACH_QUAN,KHONG_HOAN_THANH_CHU_QUAN',
    xep_loai_nghiem_thu  VARCHAR(30) NULL COMMENT 'XUAT_SAC,KHA,DAT,KHONG_DAT',
    is_deleted          TINYINT(1) NOT NULL DEFAULT 0,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by          BIGINT UNSIGNED NULL,
    UNIQUE KEY uq_nhiem_vu_ma (ma_nhiem_vu),
    KEY idx_nv_trang_thai (trang_thai),
    KEY idx_nv_nam_ke_hoach (nam_ke_hoach),
    CONSTRAINT fk_nv_loai FOREIGN KEY (loai_nhiem_vu_id) REFERENCES loai_nhiem_vu(id) ON DELETE RESTRICT,
    CONSTRAINT fk_nv_linh_vuc FOREIGN KEY (linh_vuc_id) REFERENCES linh_vuc_nghien_cuu(id) ON DELETE RESTRICT,
    CONSTRAINT fk_nv_don_vi_chu_tri FOREIGN KEY (don_vi_chu_tri_id) REFERENCES to_chuc(id) ON DELETE RESTRICT,
    CONSTRAINT fk_nv_chu_nhiem FOREIGN KEY (chu_nhiem_id) REFERENCES ca_nhan(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Lịch sử chuyển trạng thái (bắt buộc theo yêu cầu Workflow/History)
CREATE TABLE nhiem_vu_lich_su_trang_thai (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id     BIGINT UNSIGNED NOT NULL,
    trang_thai_cu   VARCHAR(50) NULL,
    trang_thai_moi  VARCHAR(50) NOT NULL,
    ghi_chu         VARCHAR(1000) NULL,
    thuc_hien_boi   BIGINT UNSIGNED NULL,
    thuc_hien_luc   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_nvlstt_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    KEY idx_nvlstt_nhiem_vu (nhiem_vu_id)
) ENGINE=InnoDB;

-- Thành viên tham gia (Ban chủ nhiệm) — N-N nhiem_vu <-> ca_nhan
CREATE TABLE nhiem_vu_thanh_vien (
    id                      BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id             BIGINT UNSIGNED NOT NULL,
    ca_nhan_id              BIGINT UNSIGNED NOT NULL,
    vai_tro_id              TINYINT UNSIGNED NOT NULL,
    created_at              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    UNIQUE KEY uq_nv_thanh_vien (nhiem_vu_id, ca_nhan_id),
    CONSTRAINT fk_nvtv_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_nvtv_ca_nhan FOREIGN KEY (ca_nhan_id) REFERENCES ca_nhan(id) ON DELETE RESTRICT,
    CONSTRAINT fk_nvtv_vai_tro FOREIGN KEY (vai_tro_id) REFERENCES vai_tro_thanh_vien_nhiem_vu(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Tổ chức phối hợp — N-N nhiem_vu <-> to_chuc
CREATE TABLE nhiem_vu_to_chuc_phoi_hop (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id         BIGINT UNSIGNED NOT NULL,
    to_chuc_id          BIGINT UNSIGNED NOT NULL,
    cam_ket_cong_viec   TEXT NULL,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    UNIQUE KEY uq_nv_to_chuc_phoi_hop (nhiem_vu_id, to_chuc_id),
    CONSTRAINT fk_nvtcph_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_nvtcph_to_chuc FOREIGN KEY (to_chuc_id) REFERENCES to_chuc(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Văn bản liên quan tới 1 nhiệm vụ — N-N nhiem_vu <-> van_ban
CREATE TABLE nhiem_vu_van_ban (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id     BIGINT UNSIGNED NOT NULL,
    van_ban_id      BIGINT UNSIGNED NOT NULL,
    vai_tro_van_ban VARCHAR(100) NULL COMMENT 'vd: QD_THANH_LAP_HOI_DONG, QD_CONG_NHAN_KET_QUA, BB_NGHIEM_THU...',
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    UNIQUE KEY uq_nv_van_ban (nhiem_vu_id, van_ban_id, vai_tro_van_ban),
    CONSTRAINT fk_nvvb_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_nvvb_van_ban FOREIGN KEY (van_ban_id) REFERENCES van_ban(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =====================================================================
-- 6. ĐỀ XUẤT & DANH MỤC NHIỆM VỤ [Phụ lục 01, 02, 06, 07]
-- =====================================================================

CREATE TABLE de_xuat_nhiem_vu (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id         BIGINT UNSIGNED NOT NULL,
    don_vi_de_xuat_id   BIGINT UNSIGNED NOT NULL,
    giai_trinh_cap_thiet TEXT NULL,
    san_pham_du_kien    TEXT NULL,
    diem_trung_binh     DECIMAL(5,2) NULL,
    ket_qua             VARCHAR(30) NULL COMMENT 'DU_DIEU_KIEN,KHONG_DU_DIEU_KIEN',
    trang_thai          VARCHAR(30) NOT NULL DEFAULT 'CHO_DANH_GIA',
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by          BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_dxnv_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_dxnv_don_vi FOREIGN KEY (don_vi_de_xuat_id) REFERENCES to_chuc(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE danh_muc_nhiem_vu (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nam             SMALLINT NOT NULL,
    chuyen_nganh    VARCHAR(200) NULL,
    loai_danh_muc   VARCHAR(30) NOT NULL COMMENT 'DUA_RA_TUYEN_CHON,GIAO_CHU_TRI',
    quyet_dinh_phe_duyet_id BIGINT UNSIGNED NULL COMMENT 'FK van_ban: QD phe duyet danh muc',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by      BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_dm_quyet_dinh FOREIGN KEY (quyet_dinh_phe_duyet_id) REFERENCES van_ban(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE danh_muc_nhiem_vu_item (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    danh_muc_id         BIGINT UNSIGNED NOT NULL,
    nhiem_vu_id         BIGINT UNSIGNED NOT NULL,
    thu_tu              INT UNSIGNED NULL,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    UNIQUE KEY uq_danh_muc_item (danh_muc_id, nhiem_vu_id),
    CONSTRAINT fk_dmi_danh_muc FOREIGN KEY (danh_muc_id) REFERENCES danh_muc_nhiem_vu(id) ON DELETE CASCADE,
    CONSTRAINT fk_dmi_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================================
-- 7. THUYẾT MINH NHIỆM VỤ (09A/09B/09C) & DỰ TOÁN KINH PHÍ
-- =====================================================================

CREATE TABLE thuyet_minh_nhiem_vu (
    id                          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id                 BIGINT UNSIGNED NOT NULL,
    mau_phu_luc                 VARCHAR(10) NOT NULL COMMENT '09A,09B,09C',
    tong_quan_nghien_cuu        TEXT NULL,
    doi_tuong_pham_vi           TEXT NULL,
    phuong_phap_nghien_cuu      TEXT NULL,
    du_kien_ket_qua             TEXT NULL,
    dia_chi_ung_dung            TEXT NULL,
    hieu_qua                    TEXT NULL,
    kinh_phi_tct_cap             DECIMAL(18,2) NULL,
    kinh_phi_tu_co               DECIMAL(18,2) NULL,
    kinh_phi_khac                DECIMAL(18,2) NULL,
    tong_kinh_phi                DECIMAL(18,2) NULL,
    trang_thai                  VARCHAR(30) NOT NULL DEFAULT 'DU_THAO' COMMENT 'DU_THAO,DA_PHE_DUYET',
    ngay_phe_duyet               DATE NULL,
    is_deleted                  TINYINT(1) NOT NULL DEFAULT 0,
    created_at                  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by                  BIGINT UNSIGNED NULL,
    updated_at                  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by                  BIGINT UNSIGNED NULL,
    UNIQUE KEY uq_thuyet_minh_nhiem_vu (nhiem_vu_id),
    CONSTRAINT fk_tm_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE noi_dung_cong_viec (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    thuyet_minh_id      BIGINT UNSIGNED NOT NULL,
    thu_tu              INT UNSIGNED NOT NULL,
    noi_dung_cong_viec  VARCHAR(1000) NOT NULL,
    san_pham_phai_dat   VARCHAR(1000) NULL,
    tu_ngay             DATE NULL,
    den_ngay            DATE NULL,
    co_quan_thuc_hien   VARCHAR(500) NULL,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_ndcv_thuyet_minh FOREIGN KEY (thuyet_minh_id) REFERENCES thuyet_minh_nhiem_vu(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE khoan_muc_chi (
    id              TINYINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ma              VARCHAR(30) NOT NULL,
    ten             VARCHAR(300) NOT NULL,
    UNIQUE KEY uq_khoan_muc_chi_ma (ma)
) ENGINE=InnoDB;
-- Seed: TIEN_CONG_LAO_DONG, VAT_TU_NGUYEN_NHIEN_VAT_LIEU, MUA_SAM_SUA_CHUA_TSCD, HOI_THAO_KHOA_HOC,
--       DIEU_TRA_KHAO_SAT, HOP_HOI_DONG_CO_SO, CHI_KHAC, QUAN_LY_CHUNG, KINH_PHI_HO_TRO_CONG_NGHE

CREATE TABLE du_toan_khoan_chi (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    thuyet_minh_id      BIGINT UNSIGNED NOT NULL,
    khoan_muc_chi_id    TINYINT UNSIGNED NOT NULL,
    noi_dung            VARCHAR(1000) NULL,
    thanh_tien          DECIMAL(18,2) NOT NULL DEFAULT 0,
    nguon_tct_cap        DECIMAL(18,2) NOT NULL DEFAULT 0,
    nguon_tu_co          DECIMAL(18,2) NOT NULL DEFAULT 0,
    nguon_khac           DECIMAL(18,2) NOT NULL DEFAULT 0,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_dtkc_thuyet_minh FOREIGN KEY (thuyet_minh_id) REFERENCES thuyet_minh_nhiem_vu(id) ON DELETE CASCADE,
    CONSTRAINT fk_dtkc_khoan_muc FOREIGN KEY (khoan_muc_chi_id) REFERENCES khoan_muc_chi(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =====================================================================
-- 8. HỒ SƠ ĐĂNG KÝ TUYỂN CHỌN [Phụ lục 08, 10, 11A, 11B, 12]
-- =====================================================================

CREATE TABLE ho_so_dang_ky_tuyen_chon (
    id                      BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id             BIGINT UNSIGNED NOT NULL,
    to_chuc_dang_ky_id      BIGINT UNSIGNED NOT NULL,
    ca_nhan_dang_ky_id      BIGINT UNSIGNED NOT NULL,
    thuyet_minh_id          BIGINT UNSIGNED NULL,
    ngay_nop                DATETIME NOT NULL,
    niem_phong_hop_le       TINYINT(1) NOT NULL DEFAULT 1,
    ho_so_hop_le            TINYINT(1) NULL,
    ly_do_khong_hop_le      VARCHAR(1000) NULL,
    tong_diem_trung_binh    DECIMAL(5,2) NULL,
    diem_noi_dung           DECIMAL(5,2) NULL,
    diem_nang_luc           DECIMAL(5,2) NULL,
    xep_hang                INT UNSIGNED NULL,
    trang_thai              VARCHAR(30) NOT NULL DEFAULT 'DA_NOP' COMMENT 'DA_NOP,HOP_LE,KHONG_HOP_LE,TRUNG_TUYEN,KHONG_TRUNG_TUYEN',
    is_deleted              TINYINT(1) NOT NULL DEFAULT 0,
    created_at              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by              BIGINT UNSIGNED NULL,
    updated_at              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by              BIGINT UNSIGNED NULL,
    CONSTRAINT fk_hsdktc_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_hsdktc_to_chuc FOREIGN KEY (to_chuc_dang_ky_id) REFERENCES to_chuc(id) ON DELETE RESTRICT,
    CONSTRAINT fk_hsdktc_ca_nhan FOREIGN KEY (ca_nhan_dang_ky_id) REFERENCES ca_nhan(id) ON DELETE RESTRICT,
    CONSTRAINT fk_hsdktc_thuyet_minh FOREIGN KEY (thuyet_minh_id) REFERENCES thuyet_minh_nhiem_vu(id) ON DELETE SET NULL,
    KEY idx_hsdktc_nhiem_vu (nhiem_vu_id)
) ENGINE=InnoDB;

CREATE TABLE nang_luc_to_chuc (
    id                      BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ho_so_id                BIGINT UNSIGNED NOT NULL,
    chuc_nang_nhiem_vu      TEXT NULL,
    so_can_bo_tien_si       INT UNSIGNED NULL DEFAULT 0,
    so_can_bo_thac_si       INT UNSIGNED NULL DEFAULT 0,
    so_can_bo_dai_hoc       INT UNSIGNED NULL DEFAULT 0,
    kinh_nghiem_thanh_tuu   TEXT NULL,
    co_so_vat_chat          TEXT NULL,
    kha_nang_huy_dong_von   TEXT NULL,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_nltc_ho_so FOREIGN KEY (ho_so_id) REFERENCES ho_so_dang_ky_tuyen_chon(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================================
-- 9. HỘI ĐỒNG KHCN [Điều 3, Phụ lục 03,13,27,35 + 14-19,28-31]
-- =====================================================================

CREATE TABLE hoi_dong (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    loai_hoi_dong_id    TINYINT UNSIGNED NOT NULL,
    nhiem_vu_id         BIGINT UNSIGNED NULL COMMENT 'NULL neu la hoi dong xac dinh nhiem vu / tuyen chon dung chung nhieu nhiem vu',
    chuyen_nganh        VARCHAR(200) NULL,
    nam                 SMALLINT NULL,
    quyet_dinh_thanh_lap_id BIGINT UNSIGNED NULL COMMENT 'FK van_ban',
    ngay_hop            DATETIME NULL,
    trang_thai          VARCHAR(30) NOT NULL DEFAULT 'DA_THANH_LAP' COMMENT 'DA_THANH_LAP,DA_HOP,DA_KET_LUAN',
    ket_luan             TEXT NULL,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by          BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_hd_loai FOREIGN KEY (loai_hoi_dong_id) REFERENCES loai_hoi_dong(id) ON DELETE RESTRICT,
    CONSTRAINT fk_hd_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_hd_quyet_dinh FOREIGN KEY (quyet_dinh_thanh_lap_id) REFERENCES van_ban(id) ON DELETE SET NULL,
    KEY idx_hd_nhiem_vu (nhiem_vu_id)
) ENGINE=InnoDB;

CREATE TABLE hoi_dong_thanh_vien (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    hoi_dong_id     BIGINT UNSIGNED NOT NULL,
    ca_nhan_id      BIGINT UNSIGNED NOT NULL,
    vai_tro_id      TINYINT UNSIGNED NOT NULL,
    vang_mat        TINYINT(1) NOT NULL DEFAULT 0,
    ly_do_vang_mat  VARCHAR(500) NULL,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    UNIQUE KEY uq_hd_thanh_vien (hoi_dong_id, ca_nhan_id),
    CONSTRAINT fk_hdtv_hoi_dong FOREIGN KEY (hoi_dong_id) REFERENCES hoi_dong(id) ON DELETE CASCADE,
    CONSTRAINT fk_hdtv_ca_nhan FOREIGN KEY (ca_nhan_id) REFERENCES ca_nhan(id) ON DELETE RESTRICT,
    CONSTRAINT fk_hdtv_vai_tro FOREIGN KEY (vai_tro_id) REFERENCES vai_tro_hoi_dong(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Phân công phản biện cho từng hồ sơ (Phụ lục 14)
CREATE TABLE phan_cong_phan_bien (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    hoi_dong_id         BIGINT UNSIGNED NOT NULL,
    ho_so_id            BIGINT UNSIGNED NULL,
    nhiem_vu_id         BIGINT UNSIGNED NULL,
    phan_bien_1_id      BIGINT UNSIGNED NOT NULL,
    phan_bien_2_id      BIGINT UNSIGNED NULL,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_pcpb_hoi_dong FOREIGN KEY (hoi_dong_id) REFERENCES hoi_dong(id) ON DELETE CASCADE,
    CONSTRAINT fk_pcpb_ho_so FOREIGN KEY (ho_so_id) REFERENCES ho_so_dang_ky_tuyen_chon(id) ON DELETE CASCADE,
    CONSTRAINT fk_pcpb_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_pcpb_pb1 FOREIGN KEY (phan_bien_1_id) REFERENCES ca_nhan(id) ON DELETE RESTRICT,
    CONSTRAINT fk_pcpb_pb2 FOREIGN KEY (phan_bien_2_id) REFERENCES ca_nhan(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Phiếu nhận xét (Phụ lục 15, 28)
CREATE TABLE phieu_nhan_xet (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    hoi_dong_id         BIGINT UNSIGNED NOT NULL,
    ho_so_id            BIGINT UNSIGNED NULL,
    nhiem_vu_id         BIGINT UNSIGNED NULL,
    ca_nhan_id          BIGINT UNSIGNED NOT NULL COMMENT 'Uy vien nhan xet',
    la_phan_bien        TINYINT(1) NOT NULL DEFAULT 0,
    noi_dung_nhan_xet   TEXT NULL,
    uu_diem             TEXT NULL,
    han_che             TEXT NULL,
    kien_nghi           TEXT NULL,
    ket_luan            VARCHAR(50) NULL COMMENT 'DU_DIEU_KIEN_BAO_VE,KHONG_DU_DIEU_KIEN_BAO_VE',
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_pnx_hoi_dong FOREIGN KEY (hoi_dong_id) REFERENCES hoi_dong(id) ON DELETE CASCADE,
    CONSTRAINT fk_pnx_ho_so FOREIGN KEY (ho_so_id) REFERENCES ho_so_dang_ky_tuyen_chon(id) ON DELETE CASCADE,
    CONSTRAINT fk_pnx_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_pnx_ca_nhan FOREIGN KEY (ca_nhan_id) REFERENCES ca_nhan(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Phiếu chấm điểm (Phụ lục 04, 16, 29)
CREATE TABLE phieu_cham_diem (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    hoi_dong_id         BIGINT UNSIGNED NOT NULL,
    ho_so_id            BIGINT UNSIGNED NULL,
    nhiem_vu_id         BIGINT UNSIGNED NULL,
    de_xuat_id          BIGINT UNSIGNED NULL,
    ca_nhan_id          BIGINT UNSIGNED NOT NULL,
    diem_noi_dung       DECIMAL(5,2) NULL,
    diem_nang_luc       DECIMAL(5,2) NULL,
    tong_diem           DECIMAL(5,2) NOT NULL,
    chi_tiet_diem_json  JSON NULL COMMENT 'Diem theo tung tieu chi con',
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_pcd_hoi_dong FOREIGN KEY (hoi_dong_id) REFERENCES hoi_dong(id) ON DELETE CASCADE,
    CONSTRAINT fk_pcd_ho_so FOREIGN KEY (ho_so_id) REFERENCES ho_so_dang_ky_tuyen_chon(id) ON DELETE CASCADE,
    CONSTRAINT fk_pcd_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_pcd_de_xuat FOREIGN KEY (de_xuat_id) REFERENCES de_xuat_nhiem_vu(id) ON DELETE CASCADE,
    CONSTRAINT fk_pcd_ca_nhan FOREIGN KEY (ca_nhan_id) REFERENCES ca_nhan(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Biên bản kiểm phiếu (Phụ lục 05, 17, 30)
CREATE TABLE bien_ban_kiem_phieu (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    hoi_dong_id         BIGINT UNSIGNED NOT NULL,
    so_phieu_phat_ra    INT UNSIGNED NOT NULL DEFAULT 0,
    so_phieu_thu_ve     INT UNSIGNED NOT NULL DEFAULT 0,
    so_phieu_hop_le     INT UNSIGNED NOT NULL DEFAULT 0,
    truong_ban_id       BIGINT UNSIGNED NOT NULL,
    thanh_vien_1_id     BIGINT UNSIGNED NULL,
    thanh_vien_2_id     BIGINT UNSIGNED NULL,
    van_ban_id          BIGINT UNSIGNED NULL,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_bbkp_hoi_dong FOREIGN KEY (hoi_dong_id) REFERENCES hoi_dong(id) ON DELETE CASCADE,
    CONSTRAINT fk_bbkp_truong_ban FOREIGN KEY (truong_ban_id) REFERENCES ca_nhan(id) ON DELETE RESTRICT,
    CONSTRAINT fk_bbkp_van_ban FOREIGN KEY (van_ban_id) REFERENCES van_ban(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Biên bản họp hội đồng (Phụ lục 06,12,19,25,31,36A/36B) - generic, phân biệt bằng loai_bien_ban
CREATE TABLE bien_ban_hop (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    loai_bien_ban       VARCHAR(50) NOT NULL COMMENT 'XAC_DINH_DANH_MUC,MO_HO_SO,TUYEN_CHON,NGHIEM_THU_CO_SO,NGHIEM_THU_TCT,DIEM_DUNG_KY_THUAT,XAC_NHAN_BO_SUNG,XAC_NHAN_GIAO_NOP,THANH_LY_HOP_DONG',
    hoi_dong_id         BIGINT UNSIGNED NULL,
    nhiem_vu_id         BIGINT UNSIGNED NULL,
    van_ban_id          BIGINT UNSIGNED NULL COMMENT 'FK van_ban ghi so hieu/nguoi ky/ngay',
    ket_qua             VARCHAR(30) NULL COMMENT 'DAT,KHONG_DAT,XUAT_SAC,KHA',
    diem_trung_binh     DECIMAL(5,2) NULL,
    ket_luan            TEXT NULL,
    kien_nghi           TEXT NULL,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by          BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_bbh_hoi_dong FOREIGN KEY (hoi_dong_id) REFERENCES hoi_dong(id) ON DELETE CASCADE,
    CONSTRAINT fk_bbh_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_bbh_van_ban FOREIGN KEY (van_ban_id) REFERENCES van_ban(id) ON DELETE SET NULL,
    KEY idx_bbh_nhiem_vu (nhiem_vu_id),
    KEY idx_bbh_loai (loai_bien_ban)
) ENGINE=InnoDB;

-- =====================================================================
-- 10. HỢP ĐỒNG KHCN [Phụ lục 21, 22, 23]
-- =====================================================================

CREATE TABLE hop_dong_khcn (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id         BIGINT UNSIGNED NOT NULL,
    so_hop_dong         VARCHAR(100) NOT NULL,
    ngay_ky             DATE NOT NULL,
    hinh_thuc_khoan_chi VARCHAR(30) NOT NULL COMMENT 'DEN_SAN_PHAM_CUOI_CUNG,MOT_PHAN',
    tong_kinh_phi       DECIMAL(18,2) NOT NULL,
    ben_a_nguoi_dai_dien VARCHAR(200) NULL,
    ben_b_to_chuc_id     BIGINT UNSIGNED NULL,
    ben_b_nguoi_dai_dien VARCHAR(200) NULL,
    thoi_gian_thuc_hien_thang SMALLINT NULL,
    trang_thai          VARCHAR(30) NOT NULL DEFAULT 'CON_HIEU_LUC' COMMENT 'CON_HIEU_LUC,DA_GIA_HAN,DA_CHAM_DUT,DA_THANH_LY',
    van_ban_id          BIGINT UNSIGNED NULL,
    is_deleted          TINYINT(1) NOT NULL DEFAULT 0,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by          BIGINT UNSIGNED NULL,
    UNIQUE KEY uq_hop_dong_so (so_hop_dong),
    UNIQUE KEY uq_hop_dong_nhiem_vu (nhiem_vu_id),
    CONSTRAINT fk_hdkc_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_hdkc_ben_b FOREIGN KEY (ben_b_to_chuc_id) REFERENCES to_chuc(id) ON DELETE RESTRICT,
    CONSTRAINT fk_hdkc_van_ban FOREIGN KEY (van_ban_id) REFERENCES van_ban(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE phu_luc_hop_dong (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    hop_dong_id         BIGINT UNSIGNED NOT NULL,
    loai_dieu_chinh     VARCHAR(50) NOT NULL COMMENT 'GIA_HAN,THAY_DOI_CHU_NHIEM,DIEU_CHINH_NOI_DUNG,DIEU_CHINH_KINH_PHI',
    noi_dung            TEXT NULL,
    ngay_ket_thuc_moi   DATE NULL,
    van_ban_id          BIGINT UNSIGNED NULL,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_plhd_hop_dong FOREIGN KEY (hop_dong_id) REFERENCES hop_dong_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_plhd_van_ban FOREIGN KEY (van_ban_id) REFERENCES van_ban(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =====================================================================
-- 11. BÁO CÁO [Phụ lục 24A, 24B]
-- =====================================================================

CREATE TABLE bao_cao (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id         BIGINT UNSIGNED NOT NULL,
    loai_bao_cao        VARCHAR(30) NOT NULL COMMENT 'TONG_KET,TOM_TAT,GIUA_KY,UNG_DUNG_DINH_KY',
    tieu_de             VARCHAR(500) NULL,
    noi_dung            LONGTEXT NULL,
    ky_bao_cao          DATE NULL COMMENT 'Cho bao cao dinh ky ung dung 6 thang / hang nam',
    trang_thai          VARCHAR(30) NOT NULL DEFAULT 'DU_THAO' COMMENT 'DU_THAO,DA_NOP,DA_DUYET',
    is_deleted          TINYINT(1) NOT NULL DEFAULT 0,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by          BIGINT UNSIGNED NULL,
    CONSTRAINT fk_bc_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    KEY idx_bc_nhiem_vu (nhiem_vu_id)
) ENGINE=InnoDB;

-- =====================================================================
-- 12. KẾT QUẢ NGHIÊN CỨU & TÀI SẢN & XỬ LÝ KHÔNG HOÀN THÀNH
-- =====================================================================

CREATE TABLE ket_qua_nghien_cuu (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id         BIGINT UNSIGNED NOT NULL,
    ten_ket_qua         VARCHAR(1000) NOT NULL,
    mo_ta               TEXT NULL,
    dang_ket_qua        VARCHAR(200) NULL,
    is_deleted          TINYINT(1) NOT NULL DEFAULT 0,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    CONSTRAINT fk_kqnc_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE chuyen_giao_ket_qua (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ket_qua_id          BIGINT UNSIGNED NOT NULL,
    to_chuc_nhan_id     BIGINT UNSIGNED NOT NULL,
    nguoi_nhan          VARCHAR(200) NULL,
    ngay_chuyen_giao    DATE NOT NULL,
    van_ban_id          BIGINT UNSIGNED NULL,
    han_bao_cao_3_nam_tu DATE NULL,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_cgkq_ket_qua FOREIGN KEY (ket_qua_id) REFERENCES ket_qua_nghien_cuu(id) ON DELETE CASCADE,
    CONSTRAINT fk_cgkq_to_chuc FOREIGN KEY (to_chuc_nhan_id) REFERENCES to_chuc(id) ON DELETE RESTRICT,
    CONSTRAINT fk_cgkq_van_ban FOREIGN KEY (van_ban_id) REFERENCES van_ban(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE tai_san_nhiem_vu (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id         BIGINT UNSIGNED NOT NULL,
    ten_tai_san         VARCHAR(500) NOT NULL,
    nguon_hinh_thanh     VARCHAR(200) NULL COMMENT 'MUA_SAM,HINH_THANH_TU_KET_QUA',
    gia_tri              DECIMAL(18,2) NULL,
    hinh_thuc_xu_ly      VARCHAR(200) NULL COMMENT 'GIAO,BAN,DIEU_CHUYEN,THANH_LY',
    van_ban_xu_ly_id      BIGINT UNSIGNED NULL,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_tsnv_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_tsnv_van_ban FOREIGN KEY (van_ban_xu_ly_id) REFERENCES van_ban(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Xử lý nhiệm vụ không hoàn thành (Chương V, Điều 28-32)
CREATE TABLE xu_ly_khong_hoan_thanh (
    id                      BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nhiem_vu_id             BIGINT UNSIGNED NOT NULL,
    nguyen_nhan             VARCHAR(30) NOT NULL COMMENT 'KHACH_QUAN,CHU_QUAN',
    ly_do                    TEXT NULL,
    hoi_dong_diem_dung_id     BIGINT UNSIGNED NULL,
    kinh_phi_da_tam_ung       DECIMAL(18,2) NULL,
    kinh_phi_da_su_dung       DECIMAL(18,2) NULL,
    kinh_phi_duoc_thanh_toan  DECIMAL(18,2) NULL,
    kinh_phi_phai_hoan_tra    DECIMAL(18,2) NULL,
    ty_le_thu_hoi             DECIMAL(5,2) NULL COMMENT 'Toi thieu 40% neu chu quan (ND 95/2014/ND-CP)',
    quyet_dinh_dinh_chi_id    BIGINT UNSIGNED NULL,
    han_cam_dang_ky_chu_nhiem_den DATE NULL COMMENT '3 nam ke tu ngay ket thuc hop dong',
    han_cam_don_vi_tuyen_chon_den DATE NULL,
    created_at              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by              BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_xlkht_nhiem_vu FOREIGN KEY (nhiem_vu_id) REFERENCES nhiem_vu_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_xlkht_hoi_dong FOREIGN KEY (hoi_dong_diem_dung_id) REFERENCES hoi_dong(id) ON DELETE SET NULL,
    CONSTRAINT fk_xlkht_qd_dinh_chi FOREIGN KEY (quyet_dinh_dinh_chi_id) REFERENCES van_ban(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Thanh lý hợp đồng (Phụ lục 37A/37B)
CREATE TABLE thanh_ly_hop_dong (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    hop_dong_id         BIGINT UNSIGNED NOT NULL,
    ket_qua             VARCHAR(30) NOT NULL COMMENT 'HOAN_THANH,KHONG_HOAN_THANH',
    tong_kinh_phi_quyet_toan DECIMAL(18,2) NULL,
    kinh_phi_phai_hoan_tra    DECIMAL(18,2) NULL,
    van_ban_id          BIGINT UNSIGNED NULL,
    ngay_thanh_ly       DATE NOT NULL,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by          BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    UNIQUE KEY uq_thanh_ly_hop_dong (hop_dong_id),
    CONSTRAINT fk_tlhd_hop_dong FOREIGN KEY (hop_dong_id) REFERENCES hop_dong_khcn(id) ON DELETE CASCADE,
    CONSTRAINT fk_tlhd_van_ban FOREIGN KEY (van_ban_id) REFERENCES van_ban(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =====================================================================
-- 13. AUDIT LOG [ASSUMPTION - kỹ thuật]
-- =====================================================================

CREATE TABLE audit_log (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    entity_type     VARCHAR(100) NOT NULL,
    entity_id       BIGINT UNSIGNED NOT NULL,
    hanh_dong       VARCHAR(50) NOT NULL COMMENT 'CREATE,UPDATE,DELETE,SUBMIT,APPROVE,REJECT,REQUEST_REVISION,RESUBMIT,ASSIGN,EVALUATE,ACCEPT',
    gia_tri_cu       JSON NULL,
    gia_tri_moi      JSON NULL,
    thuc_hien_boi    BIGINT UNSIGNED NULL,
    dia_chi_ip       VARCHAR(64) NULL,
    thuc_hien_luc    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by         BIGINT UNSIGNED NULL,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    updated_by         BIGINT UNSIGNED NULL,
    is_deleted         TINYINT(1) NOT NULL DEFAULT 0,
    KEY idx_audit_entity (entity_type, entity_id),
    KEY idx_audit_user (thuc_hien_boi),
    CONSTRAINT fk_audit_user FOREIGN KEY (thuc_hien_boi) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================================
-- 14. SEED DATA TỐI THIỂU (DEMO DATA — xem seed.sql cho dữ liệu mẫu đầy đủ)
-- =====================================================================

INSERT INTO loai_nhiem_vu (ma, ten) VALUES
('DE_TAI','Đề tài khoa học và công nghệ'),
('DE_AN','Đề án khoa học và công nghệ'),
('DU_AN_SXTN','Dự án sản xuất thử nghiệm');

INSERT INTO linh_vuc_nghien_cuu (ma, ten) VALUES
('QUAN_LY_VAN_TAI','Quản lý, Vận tải'),
('KET_CAU_HA_TANG','Kết cấu hạ tầng'),
('CONG_NGHE_THONG_TIN','Công nghệ thông tin'),
('CO_KHI','Cơ khí'),
('MOI_TRUONG','Môi trường');

INSERT INTO loai_hoi_dong (ma, ten, so_luong_toi_thieu, so_luong_toi_da) VALUES
('TU_VAN_XAC_DINH_NHIEM_VU','Hội đồng tư vấn xác định nhiệm vụ KHCN',7,9),
('TU_VAN_TUYEN_CHON','Hội đồng tư vấn tuyển chọn, giao trực tiếp nhiệm vụ KHCN',7,9),
('NGHIEM_THU_CO_SO','Hội đồng đánh giá, nghiệm thu nhiệm vụ KHCN cấp cơ sở',5,7),
('NGHIEM_THU_TCT','Hội đồng đánh giá, nghiệm thu nhiệm vụ KHCN cấp Tổng công ty',5,11),
('DIEM_DUNG_KY_THUAT','Hội đồng xác định điểm dừng kỹ thuật nhiệm vụ KHCN',5,9);

INSERT INTO vai_tro_hoi_dong (ma, ten) VALUES
('CHU_TICH','Chủ tịch Hội đồng'),
('PHO_CHU_TICH','Phó Chủ tịch Hội đồng'),
('UY_VIEN_PHAN_BIEN','Ủy viên phản biện'),
('UY_VIEN','Ủy viên'),
('UY_VIEN_THU_KY','Ủy viên thư ký'),
('THU_KY_HANH_CHINH','Thư ký hành chính'),
('THU_KY_KHOA_HOC','Thư ký khoa học'),
('DAI_BIEU','Đại biểu mời dự');

INSERT INTO vai_tro_thanh_vien_nhiem_vu (ma, ten) VALUES
('CHU_NHIEM','Chủ nhiệm'),
('THANH_VIEN_CHINH','Thành viên chính'),
('THU_KY_KHOA_HOC','Thư ký khoa học'),
('THANH_VIEN','Thành viên'),
('KTV_HO_TRO','Kỹ thuật viên/Hỗ trợ');

INSERT INTO khoan_muc_chi (ma, ten) VALUES
('TIEN_CONG_LAO_DONG','Tiền công lao động trực tiếp (khoa học, phổ thông)'),
('VAT_TU_NGUYEN_NHIEN_VAT_LIEU','Vật tư, nguyên, nhiên, vật liệu'),
('MUA_SAM_SUA_CHUA_TSCD','Mua sắm, sửa chữa tài sản cố định'),
('HOI_THAO_KHOA_HOC','Chi hội thảo khoa học phục vụ hoạt động nghiên cứu'),
('DIEU_TRA_KHAO_SAT','Chi điều tra, khảo sát thu thập số liệu'),
('HOP_HOI_DONG_CO_SO','Chi họp hội đồng cấp cơ sở đánh giá kết quả'),
('CHI_KHAC','Chi khác'),
('QUAN_LY_CHUNG','Chi quản lý chung'),
('KINH_PHI_HO_TRO_CONG_NGHE','Kinh phí hỗ trợ công nghệ (Dự án SXTN)');

INSERT INTO roles (code, name, description) VALUES
('ADMIN','Quản trị hệ thống','Toàn quyền quản trị — [ASSUMPTION, không có trong PDF]'),
('MANAGER','Lãnh đạo/Trưởng ban','Phê duyệt, ký quyết định — [ASSUMPTION]'),
('STAFF','Chuyên viên Ban HTQT&KHCN','Xử lý nghiệp vụ hàng ngày — [ASSUMPTION]'),
('REVIEWER','Thành viên Hội đồng/Phản biện','Đánh giá, chấm điểm — [ASSUMPTION]'),
('USER','Người dùng đơn vị chủ trì','Nộp hồ sơ, báo cáo — [ASSUMPTION]');

INSERT INTO phong_ban (ma_phong_ban, ten_phong_ban) VALUES
('HTQT_KHCN','Ban Hợp tác quốc tế và Khoa học công nghệ'),
('TCKT','Ban Tài chính Kế toán'),
('KHKD','Ban Kế hoạch Kinh doanh'),
('KHDT','Ban Kế hoạch Đầu tư'),
('QTCN','Ban Quản trị công nghệ'),
('KIEM_SOAT_NOI_BO','Ban Kiểm soát nội bộ'),
('VAN_PHONG','Văn phòng Tổng công ty');
