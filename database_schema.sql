-- ========================================
-- DATABASE SCHEMA UNTUK SKHM
-- ========================================

-- Tabel Users (sudah ada, ini hanya referensi)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin', 'petugas') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Pengajuan SKHM (Surat Keterangan Hak Milik)
CREATE TABLE IF NOT EXISTS pengajuan_skhm (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  
  -- Data Penandatangan (Kepala Desa/Lurah)
  nama_penandatangan VARCHAR(255) NOT NULL,
  nik_penandatangan VARCHAR(16) NOT NULL,
  alamat_penandatangan TEXT NOT NULL,
  jabatan ENUM('Kepala Desa', 'Lurah') NOT NULL,
  nama_desa_lurah VARCHAR(255) NOT NULL,
  
  -- Data Pemohon (Pemilik Tanah)
  nama_pemohon VARCHAR(255) NOT NULL,
  nik_pemohon VARCHAR(16) NOT NULL,
  alamat_pemohon TEXT NOT NULL,
  usia INT NOT NULL,
  
  -- Data Tanah
  lokasi_tanah TEXT NOT NULL,
  luas_tanah DECIMAL(10, 2) NOT NULL,
  
  -- Batas-batas Tanah
  batas_utara VARCHAR(255) NOT NULL,
  batas_timur VARCHAR(255) NOT NULL,
  batas_selatan VARCHAR(255) NOT NULL,
  batas_barat VARCHAR(255) NOT NULL,
  
  -- File Upload
  file_ktp VARCHAR(255) NOT NULL,
  file_kk VARCHAR(255) NOT NULL,
  file_bukti_kepemilikan VARCHAR(255) NOT NULL,
  
  -- Status dan Tracking
  status ENUM('pending', 'disetujui', 'ditolak') DEFAULT 'pending',
  catatan TEXT NULL,
  tanggal_pengajuan DATETIME DEFAULT CURRENT_TIMESTAMP,
  tanggal_update DATETIME NULL,
  
  -- Foreign Key
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  
  -- Indexes untuk performa
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_tanggal_pengajuan (tanggal_pengajuan)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- SAMPLE DATA (Optional - untuk testing)
-- ========================================

-- Insert sample admin (password: 123456)
-- INSERT INTO users (nama, email, password, role) 
-- VALUES ('Admin SKHM', 'admin@skhm.com', '$2a$10$XQZ9Z9Z9Z9Z9Z9Z9Z9Z9Z9', 'admin');

-- Insert sample user (password: 123456)
-- INSERT INTO users (nama, email, password, role) 
-- VALUES ('Budi Santoso', 'budi@example.com', '$2a$10$XQZ9Z9Z9Z9Z9Z9Z9Z9Z9Z9', 'user');
