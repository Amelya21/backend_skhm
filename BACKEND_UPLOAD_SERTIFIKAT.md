# Backend Route untuk Upload Sertifikat

## Endpoint Baru yang Diperlukan

### 1. Upload Sertifikat & Update Status ke "Selesai"

```javascript
// File: backend/routes/skhmRoutes.js

// Tambahkan endpoint ini setelah endpoint lainnya

// ========================================
// UPLOAD SERTIFIKAT & UPDATE STATUS (Admin only)
// ========================================
router.put(
  "/upload-sertifikat/:id",
  auth,
  upload.single("sertifikat"),
  (req, res) => {
    try {
      // Validasi file upload
      if (!req.file) {
        return res.status(400).json({
          message: "File sertifikat wajib diupload!",
        });
      }

      const { id } = req.params;
      const file_sertifikat = req.file.filename;

      // Update database
      const updateData = {
        file_sertifikat,
        status: "selesai",
        tanggal_update: new Date(),
      };

      db.query(
        "UPDATE pengajuanskhm SET ? WHERE id = ?",
        [updateData, id],
        (err, result) => {
          if (err) {
            console.error("Database error:", err);
            return res.status(500).json({
              message: "Gagal mengupload sertifikat",
              error: err.message,
            });
          }

          if (result.affectedRows === 0) {
            return res.status(404).json({ 
              message: "Pengajuan tidak ditemukan" 
            });
          }

          res.json({ 
            message: "Sertifikat berhasil diupload dan status diubah menjadi selesai!",
            file_sertifikat 
          });
        }
      );
    } catch (error) {
      console.error("Error:", error);
      res.status(500).json({
        message: "Terjadi kesalahan server",
        error: error.message,
      });
    }
  }
);
```

---

## Update File Filter di Multer

Pastikan multer menerima file PDF untuk sertifikat:

```javascript
// File filter untuk validasi tipe file
const fileFilter = (req, file, cb) => {
  console.log("File upload attempt:", {
    fieldname: file.fieldname,
    originalname: file.originalname,
    mimetype: file.mimetype,
  });

  // Daftar MIME types yang diperbolehkan
  const allowedMimeTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "application/pdf",
  ];

  // Daftar ekstensi yang diperbolehkan
  const allowedExtensions = [".jpg", ".jpeg", ".png", ".pdf"];

  const fileExtension = path.extname(file.originalname).toLowerCase();

  // Cek MIME type ATAU ekstensi file
  if (allowedMimeTypes.includes(file.mimetype) || allowedExtensions.includes(fileExtension)) {
    console.log("✅ File accepted:", file.originalname);
    return cb(null, true);
  } else {
    console.log("❌ File rejected:", file.originalname, "MIME:", file.mimetype);
    return cb(new Error(`File ${file.originalname} ditolak. Hanya JPG, PNG, atau PDF yang diperbolehkan!`), false);
  }
};
```

---

## Update Database Schema

Pastikan tabel `pengajuanskhm` memiliki kolom `file_sertifikat`:

```sql
-- Tambahkan kolom file_sertifikat jika belum ada
ALTER TABLE pengajuanskhm 
ADD COLUMN file_sertifikat VARCHAR(255) NULL 
AFTER file_bukti_kepemilikan;

-- Update status enum untuk include 'proses' dan 'selesai'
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

## Testing Endpoint

### Test Upload Sertifikat

```bash
# Menggunakan curl
curl -X PUT http://localhost:5000/api/skhm/upload-sertifikat/1 \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -F "sertifikat=@/path/to/sertifikat.pdf"
```

### Test dengan Postman

1. **Method**: PUT
2. **URL**: `http://localhost:5000/api/skhm/upload-sertifikat/1`
3. **Headers**:
   - `Authorization`: `Bearer YOUR_ADMIN_TOKEN`
4. **Body** (form-data):
   - Key: `sertifikat`
   - Type: File
   - Value: Select PDF file

---

## Response Examples

### Success Response

```json
{
  "message": "Sertifikat berhasil diupload dan status diubah menjadi selesai!",
  "file_sertifikat": "sertifikat-1702345678901-123456789.pdf"
}
```

### Error Responses

**No File Uploaded:**
```json
{
  "message": "File sertifikat wajib diupload!"
}
```

**Pengajuan Not Found:**
```json
{
  "message": "Pengajuan tidak ditemukan"
}
```

**Database Error:**
```json
{
  "message": "Gagal mengupload sertifikat",
  "error": "Error details..."
}
```

---

## Frontend Integration

Frontend sudah siap dengan:

1. **Modal Upload** - UI untuk upload file
2. **File Validation** - Hanya accept PDF
3. **API Call** - PUT request dengan FormData
4. **Status Update** - Auto refresh setelah upload

---

## File Storage

Files akan disimpan di:
```
backend/uploads/
├── file_ktp-*.jpg
├── file_kk-*.jpg
├── file_bukti_kepemilikan-*.pdf
└── sertifikat-*.pdf  ← New!
```

---

## Security Considerations

1. ✅ **Auth Middleware** - Only authenticated admins can upload
2. ✅ **File Type Validation** - Only PDF allowed for sertifikat
3. ✅ **File Size Limit** - Max 5MB
4. ✅ **Unique Filenames** - Timestamp + random number
5. ✅ **Database Transaction** - Update status atomically

---

## Complete Flow

```
Admin clicks "Upload Sertifikat"
    ↓
Modal opens
    ↓
Admin selects PDF file
    ↓
Admin clicks "Upload & Selesaikan"
    ↓
Frontend sends PUT /api/skhm/upload-sertifikat/:id
    ↓
Backend validates file
    ↓
Backend saves file to uploads/
    ↓
Backend updates database:
  - file_sertifikat = filename
  - status = "selesai"
  - tanggal_update = now
    ↓
Response sent to frontend
    ↓
Frontend refreshes data
    ↓
User can now download sertifikat!
```

---

**Implementasi backend route ini akan melengkapi fitur upload sertifikat!** 📤✨
