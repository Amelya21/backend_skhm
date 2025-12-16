# 🚀 Quick Start - Testing SKHM API di Postman

## 📌 Setup Database (WAJIB!)

Jalankan SQL ini di MySQL/phpMyAdmin untuk membuat tabel:

```sql
CREATE TABLE IF NOT EXISTS pengajuan_skhm (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  
  -- Data Penandatangan
  nama_penandatangan VARCHAR(255) NOT NULL,
  nik_penandatangan VARCHAR(16) NOT NULL,
  alamat_penandatangan TEXT NOT NULL,
  jabatan ENUM('Kepala Desa', 'Lurah') NOT NULL,
  nama_desa_lurah VARCHAR(255) NOT NULL,
  
  -- Data Pemohon
  nama_pemohon VARCHAR(255) NOT NULL,
  nik_pemohon VARCHAR(16) NOT NULL,
  alamat_pemohon TEXT NOT NULL,
  usia INT NOT NULL,
  
  -- Data Tanah
  lokasi_tanah TEXT NOT NULL,
  luas_tanah DECIMAL(10, 2) NOT NULL,
  
  -- Batas Tanah
  batas_utara VARCHAR(255) NOT NULL,
  batas_timur VARCHAR(255) NOT NULL,
  batas_selatan VARCHAR(255) NOT NULL,
  batas_barat VARCHAR(255) NOT NULL,
  
  -- File Upload
  file_ktp VARCHAR(255) NOT NULL,
  file_kk VARCHAR(255) NOT NULL,
  file_bukti_kepemilikan VARCHAR(255) NOT NULL,
  
  -- Status
  status ENUM('pending', 'disetujui', 'ditolak') DEFAULT 'pending',
  catatan TEXT NULL,
  tanggal_pengajuan DATETIME DEFAULT CURRENT_TIMESTAMP,
  tanggal_update DATETIME NULL,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 🧪 Testing di Postman

### 1️⃣ Register & Login User

**Register:**
```
POST http://localhost:5000/api/auth/register
Body (JSON):
{
  "nama": "Budi Santoso",
  "email": "budi@example.com",
  "password": "123456"
}
```

**Login:**
```
POST http://localhost:5000/api/auth/login
Body (JSON):
{
  "email": "budi@example.com",
  "password": "123456"
}
```

**Simpan token dari response!**

---

### 2️⃣ Buat Pengajuan SKHM

```
POST http://localhost:5000/api/skhm
```

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Body (form-data):**

| Key | Value |
|-----|-------|
| nama_penandatangan | Kepala Desa Sukamaju |
| nik_penandatangan | 3201234567890001 |
| alamat_penandatangan | Jl. Raya Desa No. 1 |
| jabatan | Kepala Desa |
| nama_desa_lurah | Desa Sukamaju |
| nama_pemohon | Budi Santoso |
| nik_pemohon | 3201234567890002 |
| alamat_pemohon | Jl. Mawar No. 10 |
| usia | 35 |
| lokasi_tanah | Jl. Melati No. 5, Desa Sukamaju |
| luas_tanah | 500 |
| batas_utara | Jalan Raya |
| batas_timur | Tanah Pak Ahmad |
| batas_selatan | Sawah |
| batas_barat | Sungai |
| file_ktp | [Upload File] |
| file_kk | [Upload File] |
| file_bukti_kepemilikan | [Upload File] |

**Cara Upload File di Postman:**
1. Pilih tab **Body**
2. Pilih **form-data**
3. Untuk file_ktp, file_kk, file_bukti_kepemilikan:
   - Ubah type dari "Text" ke "File"
   - Klik "Select Files" dan pilih file

---

### 3️⃣ Lihat Riwayat Pengajuan

```
GET http://localhost:5000/api/skhm/my-submissions
Headers:
Authorization: Bearer YOUR_TOKEN_HERE
```

---

### 4️⃣ Admin: Update Status

**Login Admin:**
```
POST http://localhost:5000/api/auth/login-admin
Body:
{
  "email": "admin2@skhm.com",
  "password": "123456"
}
```

**Update Status:**
```
PUT http://localhost:5000/api/skhm/status/1
Headers:
Authorization: Bearer ADMIN_TOKEN
Content-Type: application/json

Body:
{
  "status": "disetujui",
  "catatan": "Pengajuan disetujui"
}
```

Status yang valid: `pending`, `disetujui`, `ditolak`

---

## 📁 File Upload

- **Format:** JPG, PNG, PDF
- **Max Size:** 2MB per file
- **Required:** 3 files (KTP, KK, Bukti Kepemilikan)

---

## 🔍 Endpoints Lengkap

| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | `/api/skhm` | User | Buat pengajuan |
| GET | `/api/skhm` | Admin | Lihat semua |
| GET | `/api/skhm/my-submissions` | User | Lihat milik sendiri |
| GET | `/api/skhm/:id` | User/Admin | Detail pengajuan |
| PUT | `/api/skhm/status/:id` | Admin | Update status |
| DELETE | `/api/skhm/:id` | Admin | Hapus pengajuan |

---

## ⚠️ Troubleshooting

**"Token tidak ditemukan"**
→ Tambahkan header `Authorization: Bearer TOKEN`

**"Semua file wajib diupload"**
→ Upload 3 file: KTP, KK, Bukti Kepemilikan

**"Semua field wajib diisi"**
→ Cek semua field di form-data

**File upload error**
→ Pastikan format JPG/PNG/PDF, max 2MB

---

**📖 Dokumentasi lengkap:** Lihat `POSTMAN_GUIDE.md`
