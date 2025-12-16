# 📤 Panduan Upload Sertifikat - Postman

## 🔧 Setup Database (WAJIB!)

Jalankan SQL berikut di MySQL/phpMyAdmin:

```sql
-- 1. Tambahkan kolom file_sertifikat
ALTER TABLE pengajuanskhm 
ADD COLUMN IF NOT EXISTS file_sertifikat VARCHAR(255) NULL;

-- 2. Update status enum
ALTER TABLE pengajuanskhm 
MODIFY COLUMN status ENUM(
  'pending',
  'proses',
  'disetujui',
  'ditolak',
  'selesai'
) DEFAULT 'pending';
```

---

## 🎯 Flow Lengkap Upload Sertifikat

### **STEP 1: Buat Pengajuan (User)**

**Endpoint:** `POST http://localhost:5000/api/skhm`

**Headers:**
```
Authorization: Bearer USER_TOKEN
```

**Body (form-data):**
- Isi semua field pengajuan + upload 3 file (KTP, KK, Bukti Kepemilikan)

**Response:**
```json
{
  "message": "Pengajuan SKHM berhasil dikirim!",
  "id": 1
}
```

**Status awal:** `pending`

---

### **STEP 2: Admin Setujui Pengajuan**

**Endpoint:** `PUT http://localhost:5000/api/skhm/status/1`

**Headers:**
```
Authorization: Bearer ADMIN_TOKEN
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "status": "disetujui",
  "catatan": "Pengajuan disetujui, sedang diproses"
}
```

**Response:**
```json
{
  "message": "Status berhasil diperbarui"
}
```

**Status sekarang:** `disetujui`

---

### **STEP 3: Admin Upload Sertifikat** ⭐ **ENDPOINT BARU!**

**Endpoint:** `PUT http://localhost:5000/api/skhm/upload-sertifikat/1`

**Method:** `PUT`

**Headers:**
```
Authorization: Bearer ADMIN_TOKEN
```

**Body (form-data):**

| Key | Value | Type |
|-----|-------|------|
| sertifikat | [Select PDF File] | **File** |

**Cara di Postman:**
1. Klik tab **"Authorization"**
   - Type: **Bearer Token**
   - Token: Paste admin token

2. Klik tab **"Body"**
   - Pilih **"form-data"**
   - Key: `sertifikat`
   - Type: **File** (ubah dari Text ke File)
   - Value: Klik "Select Files" → Pilih file PDF sertifikat

3. Klik **"Send"**

**Response Success:**
```json
{
  "message": "Sertifikat berhasil diupload dan status diubah menjadi selesai!",
  "file_sertifikat": "sertifikat-1702345678901-123456789.pdf",
  "status": "selesai"
}
```

**Status sekarang:** `selesai` ✅

---

## 📋 Endpoint Summary

| Step | Endpoint | Method | Auth | Body | Status |
|------|----------|--------|------|------|--------|
| 1 | `/api/skhm` | POST | User | form-data (15 fields + 3 files) | pending |
| 2 | `/api/skhm/status/:id` | PUT | Admin | JSON (status, catatan) | disetujui |
| 3 | `/api/skhm/upload-sertifikat/:id` | PUT | Admin | form-data (sertifikat file) | selesai |

---

## 🧪 Testing Step by Step

### **Persiapan:**

1. **Login sebagai User:**
```
POST http://localhost:5000/api/auth/login
Body: { "email": "budi@example.com", "password": "123456" }
```
→ Simpan `user_token`

2. **Login sebagai Admin:**
```
POST http://localhost:5000/api/auth/login-admin
Body: { "email": "admin2@skhm.com", "password": "123456" }
```
→ Simpan `admin_token`

---

### **Testing Upload Sertifikat:**

#### **1. Buat Pengajuan (User)**
```
POST http://localhost:5000/api/skhm
Authorization: Bearer {user_token}
Body: form-data dengan semua field + 3 file
```

#### **2. Cek Pengajuan (Admin)**
```
GET http://localhost:5000/api/skhm
Authorization: Bearer {admin_token}
```

Response akan menunjukkan pengajuan dengan `status: "pending"`

#### **3. Setujui Pengajuan (Admin)**
```
PUT http://localhost:5000/api/skhm/status/1
Authorization: Bearer {admin_token}
Content-Type: application/json

Body:
{
  "status": "disetujui",
  "catatan": "Pengajuan disetujui"
}
```

#### **4. Upload Sertifikat (Admin)** ⭐
```
PUT http://localhost:5000/api/skhm/upload-sertifikat/1
Authorization: Bearer {admin_token}

Body (form-data):
- sertifikat: [PDF File]
```

#### **5. Verifikasi (User/Admin)**
```
GET http://localhost:5000/api/skhm/1
Authorization: Bearer {token}
```

Response akan menunjukkan:
```json
{
  "id": 1,
  "status": "selesai",
  "file_sertifikat": "sertifikat-1702345678901-123456789.pdf",
  ...
}
```

---

## 📁 File Sertifikat

### **Lokasi Penyimpanan:**
```
backend-skhm/uploads/sertifikat-1702345678901-123456789.pdf
```

### **URL Akses:**
```
http://localhost:5000/uploads/sertifikat-1702345678901-123456789.pdf
```

### **Format File:**
- ✅ PDF (Recommended)
- ✅ JPG/PNG (Jika diperlukan)
- ❌ Max 5MB

---

## 🔍 Troubleshooting

### **Error: "File sertifikat wajib diupload!"**
**Solusi:**
- Pastikan field name adalah `sertifikat` (lowercase)
- Type harus **File**, bukan Text
- File sudah dipilih

### **Error: "Pengajuan tidak ditemukan"**
**Solusi:**
- Cek ID pengajuan yang benar
- Pastikan pengajuan ada di database

### **Error: "Token tidak valid"**
**Solusi:**
- Gunakan admin token, bukan user token
- Login ulang untuk mendapat token baru

### **Error: "Hanya file JPG, PNG, atau PDF yang diperbolehkan!"**
**Solusi:**
- Upload file PDF
- Pastikan file tidak corrupt
- Max size 5MB

---

## 📊 Status Flow

```
pending (Baru diajukan)
    ↓
proses (Sedang diproses - optional)
    ↓
disetujui (Disetujui, menunggu sertifikat)
    ↓
[UPLOAD SERTIFIKAT] ← Endpoint baru!
    ↓
selesai (Sertifikat sudah tersedia) ✅

Atau:

pending → ditolak (Pengajuan ditolak) ❌
```

---

## 🎨 Screenshot Postman

### **Tab Authorization:**
```
Type: Bearer Token
Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### **Tab Body:**
```
form-data:
┌─────────────┬──────────────────────┬──────┐
│ Key         │ Value                │ Type │
├─────────────┼──────────────────────┼──────┤
│ sertifikat  │ [sertifikat.pdf]     │ File │
└─────────────┴──────────────────────┴──────┘
```

---

## 💡 Tips

1. **Gunakan Environment Variables di Postman:**
   - `{{base_url}}` = `http://localhost:5000`
   - `{{admin_token}}` = Token admin
   - `{{user_token}}` = Token user

2. **Auto-save Token:**
   Di tab "Tests" pada request login:
   ```javascript
   var jsonData = pm.response.json();
   pm.environment.set("admin_token", jsonData.token);
   ```

3. **Cek Log Server:**
   Terminal akan menampilkan:
   ```
   📤 Uploading sertifikat for pengajuan ID: 1
   📄 File: sertifikat-1702345678901-123456789.pdf
   ✅ Sertifikat berhasil diupload untuk ID: 1
   ```

---

## ✅ Checklist Testing

- [ ] Database sudah diupdate (kolom file_sertifikat & status enum)
- [ ] Server sudah running
- [ ] Admin token sudah didapat
- [ ] Pengajuan sudah ada (status: disetujui)
- [ ] File PDF sertifikat sudah disiapkan
- [ ] Endpoint: `PUT /api/skhm/upload-sertifikat/:id`
- [ ] Authorization header sudah diset
- [ ] Body form-data dengan key "sertifikat" type File
- [ ] Response success dengan status "selesai"

---

**Happy Testing! 🚀📄**
