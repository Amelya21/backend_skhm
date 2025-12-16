-- ========================================
-- UPDATE DATABASE UNTUK FITUR UPLOAD SERTIFIKAT
-- ========================================

-- 1. Tambahkan kolom file_sertifikat jika belum ada
ALTER TABLE pengajuanskhm 
ADD COLUMN IF NOT EXISTS file_sertifikat VARCHAR(255) NULL 
COMMENT 'Nama file sertifikat yang diupload admin';

-- 2. Update status enum untuk include 'proses' dan 'selesai'
ALTER TABLE pengajuanskhm 
MODIFY COLUMN status ENUM(
  'pending',      -- Baru diajukan, menunggu review
  'proses',       -- Sedang diproses admin
  'disetujui',    -- Disetujui, menunggu sertifikat
  'ditolak',      -- Ditolak
  'selesai'       -- Sertifikat sudah diupload, proses selesai
) DEFAULT 'pending';

-- 3. Verifikasi struktur tabel
DESCRIBE pengajuanskhm;

-- 4. Cek data yang ada
SELECT id, nama_pemohon, status, file_sertifikat, tanggal_pengajuan 
FROM pengajuanskhm 
ORDER BY tanggal_pengajuan DESC 
LIMIT 10;
