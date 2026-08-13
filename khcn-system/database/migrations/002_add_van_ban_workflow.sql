-- Adds an approval workflow to the existing van_ban (document) table.
-- Business fields (nam, so_hieu_van_ban, trich_yeu_van_ban, nguoi_ky,
-- ngay_ban_hanh) are untouched -- only technical workflow metadata is added.

USE khcn_system;

ALTER TABLE van_ban
  ADD COLUMN trang_thai VARCHAR(20) NOT NULL DEFAULT 'NHAP' AFTER ngay_ban_hanh,
  ADD COLUMN nguoi_duyet_id BIGINT UNSIGNED NULL AFTER trang_thai,
  ADD COLUMN ngay_duyet DATETIME NULL AFTER nguoi_duyet_id,
  ADD COLUMN ly_do_tu_choi VARCHAR(500) NULL AFTER ngay_duyet,
  ADD CONSTRAINT fk_van_ban_nguoi_duyet FOREIGN KEY (nguoi_duyet_id) REFERENCES users(id) ON DELETE SET NULL,
  ADD INDEX idx_van_ban_trang_thai (trang_thai);

-- Every document that already existed before this workflow was added was
-- implicitly "final" under the old no-workflow model -- backfill them to
-- DA_DUYET (approved) so they don't disappear from any future "approved
-- documents" view. Only rows inserted after this migration default to NHAP.
UPDATE van_ban SET trang_thai = 'DA_DUYET', ngay_duyet = created_at WHERE is_deleted = 0;
