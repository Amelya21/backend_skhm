# 📘 PANDUAN TESTING API SKHM DI POSTMAN

## 📋 Daftar Isi
1. [Setup Awal](#setup-awal)
2. [Authentication](#authentication)
3. [Endpoint Pengajuan SKHM](#endpoint-pengajuan-skhm)
4. [Testing Flow](#testing-flow)

---

## 🔧 Setup Awal

### 1. Import Database Schema
Jalankan file `database_schema.sql` di MySQL:
```bash
mysql -u root -p skhm_db < database_schema.sql
```

Atau buka phpMyAdmin dan jalankan SQL dari file `database_schema.sql`

### 2. Pastikan Server Running
```bash
npm start
```

Server akan berjalan di: `http://localhost:5000`

### 3. Pastikan Folder Uploads Ada
Buat folder `uploads` di root project jika belum ada:
```bash
mkdir uploads
```

---

## 🔐 Authentication

### 1. Register User
**Endpoint:** `POST http://localhost:5000/api/auth/register`

**Body (JSON):**
```json
{
  "nama": "Budi Santoso",
  "email": "budi@example.com",
  "password": "123456"
}
```

**Response:**
```json
{
  "message": "Registrasi user berhasil"
}
```

---

### 2. Login User
**Endpoint:** `POST http://localhost:5000/api/auth/login`

**Body (JSON):**
```json
{
  "email": "budi@example.com",
  "password": "123456"
}
```

**Response:**
```json
{
  "message": "Login user berhasil",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "user"
}
```

**⚠️ PENTING:** Simpan `token` ini untuk digunakan di request selanjutnya!

---

### 3. Register Admin (Optional)
**Endpoint:** `POST http://localhost:5000/api/auth/register-admin`

**Body (JSON):**
```json
{
  "nama": "Admin SKHM",
  "email": "admin@skhm.com",
  "password": "123456"
}
```

---

### 4. Login Admin
**Endpoint:** `POST http://localhost:5000/api/auth/login-admin`

**Body (JSON):**
```json
{
  "email": "admin@skhm.com",
  "password": "123456"
}
```

---

## 📝 Endpoint Pengajuan SKHM

### 1. CREATE Pengajuan SKHM (User)
**Endpoint:** `POST http://localhost:5000/api/skhm`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: multipart/form-data
```

**Body (form-data):**

| Key | Type | Value | Required |
|-----|------|-------|----------|
| `nama_penandatangan` | Text | Kepala Desa Sukamaju | ✅ |
| `nik_penandatangan` | Text | 3201234567890001 | ✅ |
| `alamat_penandatangan` | Text | Jl. Raya Desa No. 1, Sukamaju | ✅ |
| `jabatan` | Text | Kepala Desa | ✅ |
| `nama_desa_lurah` | Text | Desa Sukamaju | ✅ |
| `nama_pemohon` | Text | Budi Santoso | ✅ |
| `nik_pemohon` | Text | 3201234567890002 | ✅ |
| `alamat_pemohon` | Text | Jl. Mawar No. 10, RT 01/RW 02 | ✅ |
| `usia` | Text | 35 | ✅ |
| `lokasi_tanah` | Text | Jl. Melati No. 5, RT 02/RW 03, Desa Sukamaju | ✅ |
| `luas_tanah` | Text | 500 | ✅ |
| `batas_utara` | Text | Jalan Raya | ✅ |
| `batas_timur` | Text | Tanah Pak Ahmad | ✅ |
| `batas_selatan` | Text | Sawah | ✅ |
| `batas_barat` | Text | Sungai | ✅ |
| `file_ktp` | File | [Upload file KTP] | ✅ |
| `file_kk` | File | [Upload file KK] | ✅ |
| `file_bukti_kepemilikan` | File | [Upload file bukti] | ✅ |

**Cara Setting di Postman:**
1. Pilih tab **Body**
2. Pilih **form-data**
3. Untuk setiap key, masukkan value sesuai tabel di atas
4. Untuk file (file_ktp, file_kk, file_bukti_kepemilikan):
   - Ubah type dari "Text" ke "File"
   - Klik "Select Files" dan pilih file dari komputer Anda
5. Jangan lupa set **Authorization** header dengan token dari login!

**Response Success:**
```json
{
  "message": "Pengajuan SKHM berhasil dikirim!",
  "id": 1
}
```

**Response Error (Missing Files):**
```json
{
  "message": "Semua file (KTP, KK, Bukti Kepemilikan) wajib diupload!"
}
```

**Response Error (Missing Fields):**
```json
{
  "message": "Semua field wajib diisi!"
}
```

---

### 2. GET All Pengajuan (Admin)
**Endpoint:** `GET http://localhost:5000/api/skhm`

**Headers:**
```
Authorization: Bearer YOUR_ADMIN_TOKEN_HERE
```

**Response:**
```json
[
  {
    "id": 1,
    "user_id": 2,
    "nama_penandatangan": "Kepala Desa Sukamaju",
    "nik_penandatangan": "3201234567890001",
    "alamat_penandatangan": "Jl. Raya Desa No. 1, Sukamaju",
    "jabatan": "Kepala Desa",
    "nama_desa_lurah": "Desa Sukamaju",
    "nama_pemohon": "Budi Santoso",
    "nik_pemohon": "3201234567890002",
    "alamat_pemohon": "Jl. Mawar No. 10, RT 01/RW 02",
    "usia": 35,
    "lokasi_tanah": "Jl. Melati No. 5, RT 02/RW 03, Desa Sukamaju",
    "luas_tanah": "500.00",
    "batas_utara": "Jalan Raya",
    "batas_timur": "Tanah Pak Ahmad",
    "batas_selatan": "Sawah",
    "batas_barat": "Sungai",
    "file_ktp": "file_ktp-1702345678901-123456789.jpg",
    "file_kk": "file_kk-1702345678902-987654321.jpg",
    "file_bukti_kepemilikan": "file_bukti_kepemilikan-1702345678903-456789123.pdf",
    "status": "pending",
    "catatan": null,
    "tanggal_pengajuan": "2024-12-12T10:30:00.000Z",
    "tanggal_update": null,
    "nama_user": "Budi Santoso",
    "email_user": "budi@example.com"
  }
]
```

---

### 3. GET Pengajuan Milik User (User)
**Endpoint:** `GET http://localhost:5000/api/skhm/my-submissions`

**Headers:**
```
Authorization: Bearer YOUR_USER_TOKEN_HERE
```

**Response:**
```json
[
  {
    "id": 1,
    "user_id": 2,
    "nama_penandatangan": "Kepala Desa Sukamaju",
    ...
    "status": "pending",
    "tanggal_pengajuan": "2024-12-12T10:30:00.000Z"
  }
]
```

---

### 4. GET Pengajuan by ID
**Endpoint:** `GET http://localhost:5000/api/skhm/:id`

**Example:** `GET http://localhost:5000/api/skhm/1`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Response:**
```json
{
  "id": 1,
  "user_id": 2,
  "nama_penandatangan": "Kepala Desa Sukamaju",
  ...
  "status": "pending",
  "nama_user": "Budi Santoso",
  "email_user": "budi@example.com"
}
```

---

### 5. UPDATE Status Pengajuan (Admin)
**Endpoint:** `PUT http://localhost:5000/api/skhm/status/:id`

**Example:** `PUT http://localhost:5000/api/skhm/status/1`

**Headers:**
```
Authorization: Bearer YOUR_ADMIN_TOKEN_HERE
Content-Type: application/json
```

**Body (JSON) - Setujui:**
```json
{
  "status": "disetujui",
  "catatan": "Pengajuan disetujui. Silakan ambil surat di kantor desa."
}
```

**Body (JSON) - Tolak:**
```json
{
  "status": "ditolak",
  "catatan": "Dokumen bukti kepemilikan tidak lengkap. Harap melengkapi."
}
```

**Response:**
```json
{
  "message": "Status berhasil diperbarui"
}
```

---

### 6. DELETE Pengajuan (Admin)
**Endpoint:** `DELETE http://localhost:5000/api/skhm/:id`

**Example:** `DELETE http://localhost:5000/api/skhm/1`

**Headers:**
```
Authorization: Bearer YOUR_ADMIN_TOKEN_HERE
```

**Response:**
```json
{
  "message": "Pengajuan SKHM berhasil dihapus"
}
```

---

## 🧪 Testing Flow (Step by Step)

### Scenario 1: User Mengajukan SKHM

1. **Register User**
   - POST `/api/auth/register`
   - Body: nama, email, password

2. **Login User**
   - POST `/api/auth/login`
   - Body: email, password
   - **Simpan token!**

3. **Buat Pengajuan SKHM**
   - POST `/api/skhm`
   - Headers: `Authorization: Bearer TOKEN`
   - Body: form-data dengan semua field + 3 file

4. **Lihat Riwayat Pengajuan**
   - GET `/api/skhm/my-submissions`
   - Headers: `Authorization: Bearer TOKEN`

---

### Scenario 2: Admin Mengelola Pengajuan

1. **Register Admin**
   - POST `/api/auth/register-admin`
   - Body: nama, email, password

2. **Login Admin**
   - POST `/api/auth/login-admin`
   - Body: email, password
   - **Simpan token admin!**

3. **Lihat Semua Pengajuan**
   - GET `/api/skhm`
   - Headers: `Authorization: Bearer ADMIN_TOKEN`

4. **Lihat Detail Pengajuan**
   - GET `/api/skhm/1`
   - Headers: `Authorization: Bearer ADMIN_TOKEN`

5. **Update Status (Setujui/Tolak)**
   - PUT `/api/skhm/status/1`
   - Headers: `Authorization: Bearer ADMIN_TOKEN`
   - Body: status, catatan

6. **Hapus Pengajuan (jika perlu)**
   - DELETE `/api/skhm/1`
   - Headers: `Authorization: Bearer ADMIN_TOKEN`

---

## 📁 File Upload Notes

### Format File yang Diterima:
- **JPG/JPEG**
- **PNG**
- **PDF**

### Ukuran Maksimal:
- **2MB per file**

### Lokasi Penyimpanan:
- File akan disimpan di folder `uploads/` dengan nama format:
  - `file_ktp-1702345678901-123456789.jpg`
  - `file_kk-1702345678902-987654321.jpg`
  - `file_bukti_kepemilikan-1702345678903-456789123.pdf`

### Akses File:
- File dapat diakses via: `http://localhost:5000/uploads/NAMA_FILE`
- Contoh: `http://localhost:5000/uploads/file_ktp-1702345678901-123456789.jpg`

---

## ❌ Common Errors

### 1. "Token tidak ditemukan"
**Solusi:** Tambahkan header `Authorization: Bearer YOUR_TOKEN`

### 2. "Token tidak valid"
**Solusi:** Login ulang untuk mendapatkan token baru

### 3. "Semua file wajib diupload"
**Solusi:** Pastikan 3 file (KTP, KK, Bukti Kepemilikan) sudah diupload

### 4. "Semua field wajib diisi"
**Solusi:** Cek semua field di form-data, pastikan tidak ada yang kosong

### 5. "Hanya file JPG, PNG, atau PDF yang diperbolehkan"
**Solusi:** Upload file dengan format yang benar

### 6. "File too large"
**Solusi:** Ukuran file maksimal 2MB, compress file terlebih dahulu

---

## 🔍 Tips Testing di Postman

1. **Buat Collection** untuk organize semua request
2. **Gunakan Environment Variables** untuk menyimpan token:
   - Variable: `user_token`
   - Variable: `admin_token`
   - Gunakan: `{{user_token}}` di Authorization header

3. **Save Response** untuk reference
4. **Test Scripts** untuk auto-save token:
   ```javascript
   // Di tab "Tests" pada request login
   var jsonData = pm.response.json();
   pm.environment.set("user_token", jsonData.token);
   ```

---

## 📞 Support

Jika ada error atau pertanyaan, cek:
1. Console log di terminal server
2. Response error message dari API
3. Database apakah data tersimpan

---

**Happy Testing! 🚀**
