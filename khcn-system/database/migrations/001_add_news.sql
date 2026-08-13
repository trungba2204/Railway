-- News module: bai_viet (article) + danh_muc_bai_viet (category)
-- Column names must match KhcnDbContext's automatic PascalCase -> snake_case
-- convention exactly (see OnModelCreating's ToSnakeCase loop).

USE khcn_system;
SET NAMES utf8mb4;

CREATE TABLE danh_muc_bai_viet (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ten VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by BIGINT UNSIGNED NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by BIGINT UNSIGNED NULL,
  is_deleted TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY uq_danh_muc_bai_viet_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE bai_viet (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tieu_de VARCHAR(300) NOT NULL,
  tom_tat VARCHAR(500) NOT NULL,
  noi_dung LONGTEXT NOT NULL,
  danh_muc_id BIGINT UNSIGNED NOT NULL,
  tac_gia_id BIGINT UNSIGNED NOT NULL,
  trang_thai VARCHAR(20) NOT NULL DEFAULT 'NHAP',
  ngay_dang DATETIME NULL,
  ly_do_tu_choi VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by BIGINT UNSIGNED NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by BIGINT UNSIGNED NULL,
  is_deleted TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_bai_viet_danh_muc FOREIGN KEY (danh_muc_id) REFERENCES danh_muc_bai_viet(id) ON DELETE RESTRICT,
  CONSTRAINT fk_bai_viet_tac_gia FOREIGN KEY (tac_gia_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_bai_viet_trang_thai (trang_thai),
  INDEX idx_bai_viet_danh_muc (danh_muc_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO danh_muc_bai_viet (ten, slug) VALUES
  ('Thông báo', 'thong-bao'),
  ('Hoạt động', 'hoat-dong'),
  ('Tin tức chung', 'tin-tuc-chung');
