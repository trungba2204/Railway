USE khcn_system;
SET NAMES utf8mb4;

CREATE TABLE su_kien (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tieu_de VARCHAR(300) NOT NULL,
  mo_ta VARCHAR(1000) NULL,
  thoi_gian_bat_dau DATETIME NOT NULL,
  thoi_gian_ket_thuc DATETIME NOT NULL,
  ca_ngay TINYINT(1) NOT NULL DEFAULT 0,
  dia_diem VARCHAR(300) NULL,
  phong_ban_id BIGINT UNSIGNED NULL,
  nguoi_tao_id BIGINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_by BIGINT UNSIGNED NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_by BIGINT UNSIGNED NULL,
  is_deleted TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_su_kien_phong_ban FOREIGN KEY (phong_ban_id) REFERENCES phong_ban(id) ON DELETE SET NULL,
  CONSTRAINT fk_su_kien_nguoi_tao FOREIGN KEY (nguoi_tao_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_su_kien_thoi_gian (thoi_gian_bat_dau, thoi_gian_ket_thuc)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
