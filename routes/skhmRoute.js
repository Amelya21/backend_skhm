const express = require("express");
const router = express.Router();
const db = require("../config/db");
const multer = require("multer");
const path = require("path");
const auth = require("../middleware/auth");
const ktpService = require("../services/ktpService");

// ========================================
// MULTER CONFIGURATION FOR FILE UPLOAD
// ========================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  },
});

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

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB per file (diperbesar dari 2MB)
  fileFilter: fileFilter,
});

// ========================================
// CREATE PENGAJUAN SKHM (User)
// ========================================
router.post(
  "/",
  auth,
  upload.fields([
    { name: "file_ktp", maxCount: 1 },
    { name: "file_kk", maxCount: 1 },
    { name: "file_bukti_kepemilikan", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      // Validasi file upload
      if (!req.files || !req.files.file_ktp || !req.files.file_kk || !req.files.file_bukti_kepemilikan) {
        return res.status(400).json({
          message: "Semua file (KTP, KK, Bukti Kepemilikan) wajib diupload!",
        });
      }

      // Ambil data dari request body
      const {
        // Data Penandatangan
        nama_penandatangan,
        nik_penandatangan,
        alamat_penandatangan,
        jabatan,
        nama_desa_lurah,

        // Data Pemohon
        nama_pemohon,
        nik_pemohon,
        alamat_pemohon,
        usia,

        // Data Tanah
        lokasi_tanah,
        luas_tanah,

        // Batas-batas Tanah
        batas_utara,
        batas_timur,
        batas_selatan,
        batas_barat,
      } = req.body;

      // Validasi field wajib
      if (
        !nama_penandatangan ||
        !nik_penandatangan ||
        !alamat_penandatangan ||
        !jabatan ||
        !nama_desa_lurah ||
        !nama_pemohon ||
        !nik_pemohon ||
        !alamat_pemohon ||
        !usia ||
        !lokasi_tanah ||
        !luas_tanah ||
        !batas_utara ||
        !batas_timur ||
        !batas_selatan ||
        !batas_barat
      ) {
        return res.status(400).json({
          message: "Semua field wajib diisi!",
        });
      }

      // Validasi format NIK
      const nikRegex = /^\d{16}$/;
      if (!nikRegex.test(nik_pemohon) || !nikRegex.test(nik_penandatangan)) {
        return res.status(400).json({
          message: "Format NIK tidak valid. NIK harus terdiri dari 16 digit angka."
        });
      }

      // Verifikasi NIK pemohon di database KTP
      try {
        const ktpPemohon = await ktpService.verifyNik(nik_pemohon);
        
        if (!ktpPemohon.isValid) {
          return res.status(400).json({
            message: "NIK pemohon tidak terdaftar di database kependudukan. Pastikan NIK yang dimasukkan benar."
          });
        }

        // Verifikasi NIK penandatangan (jika berbeda dengan pemohon)
        if (nik_pemohon !== nik_penandatangan) {
          const ktpPenandatangan = await ktpService.verifyNik(nik_penandatangan);
          
          if (!ktpPenandatangan.isValid) {
            return res.status(400).json({
              message: "NIK penandatangan tidak terdaftar di database kependudukan. Pastikan NIK yang dimasukkan benar."
            });
          }
        }
      } catch (error) {
        console.error('Error during NIK verification:', error);
        return res.status(500).json({
          message: error.message || "Terjadi kesalahan saat memverifikasi NIK. Silakan coba lagi nanti."
        });
      }

      // Ambil user_id dari token JWT
      const user_id = req.user.id;

      // Ambil nama file yang diupload
      const file_ktp = req.files.file_ktp[0].filename;
      const file_kk = req.files.file_kk[0].filename;
      const file_bukti_kepemilikan = req.files.file_bukti_kepemilikan[0].filename;

      // Data untuk insert ke database
      const data = {
        user_id,
        // Data Penandatangan
        nama_penandatangan,
        nik_penandatangan,
        alamat_penandatangan,
        jabatan,
        nama_desa_lurah,

        // Data Pemohon
        nama_pemohon,
        nik_pemohon,
        alamat_pemohon,
        usia,

        // Data Tanah
        lokasi_tanah,
        luas_tanah,

        // Batas-batas Tanah
        batas_utara,
        batas_timur,
        batas_selatan,
        batas_barat,

        // File uploads
        file_ktp,
        file_kk,
        file_bukti_kepemilikan,

        // Status default
        status: "pending",
        tanggal_pengajuan: new Date(),
      };

      // Insert ke database
      db.query("INSERT INTO pengajuanskhm SET ?", data, (err, result) => {
        if (err) {
          console.error("Database error:", err);
          return res.status(500).json({
            message: "Gagal menyimpan pengajuan SKHM",
            error: err.message,
          });
        }

        res.status(201).json({
          message: "Pengajuan SKHM berhasil dikirim!",
          id: result.insertId,
        });
      });
    } catch (error) {
      console.error("Error:", error);
      res.status(500).json({
        message: "Terjadi kesalahan server",
        error: error.message,
      });
    }
  }
);

// ========================================
// GET ALL PENGAJUAN SKHM (Admin)
// ========================================
router.get("/", auth, (req, res) => {
  // Query dengan JOIN untuk mendapatkan nama user
  const query = `
    SELECT 
      ps.*,
      u.nama as nama_user,
      u.email as email_user
    FROM pengajuanskhm ps
    LEFT JOIN users u ON ps.user_id = u.id
    ORDER BY ps.tanggal_pengajuan DESC
  `;

  db.query(query, (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({
        message: "Gagal mengambil data pengajuan",
        error: err.message,
      });
    }
    res.json(result);
  });
});

// ========================================
// GET PENGAJUAN BY USER (User melihat riwayatnya sendiri)
// ========================================
router.get("/my-submissions", auth, (req, res) => {
  const user_id = req.user.id;

  db.query(
    "SELECT * FROM pengajuanskhm WHERE user_id = ? ORDER BY tanggal_pengajuan DESC",
    [user_id],
    (err, result) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({
          message: "Gagal mengambil data pengajuan",
          error: err.message,
        });
      }
      res.json(result);
    }
  );
});

// ========================================
// GET PENGAJUAN BY ID
// ========================================
router.get("/:id", auth, (req, res) => {
  const query = `
    SELECT 
      ps.*,
      u.nama as nama_user,
      u.email as email_user
    FROM pengajuanskhm ps
    LEFT JOIN users u ON ps.user_id = u.id
    WHERE ps.id = ?
  `;

  db.query(query, [req.params.id], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({
        message: "Gagal mengambil data pengajuan",
        error: err.message,
      });
    }

    if (result.length === 0) {
      return res.status(404).json({ message: "Pengajuan tidak ditemukan" });
    }

    res.json(result[0]);
  });
});

// ========================================
// UPDATE STATUS PENGAJUAN (Admin only)
// ========================================
router.put("/status/:id", auth, (req, res) => {
  const { status, catatan } = req.body;

  // Validasi status
  const validStatus = ["pending", "disetujui", "ditolak"];
  if (!validStatus.includes(status)) {
    return res.status(400).json({
      message: "Status tidak valid. Gunakan: pending, disetujui, atau ditolak",
    });
  }

  const updateData = {
    status,
    catatan: catatan || null,
    tanggal_update: new Date(),
  };

  db.query(
    "UPDATE pengajuanskhm SET ? WHERE id = ?",
    [updateData, req.params.id],
    (err, result) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({
          message: "Gagal memperbarui status",
          error: err.message,
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Pengajuan tidak ditemukan" });
      }

      res.json({ message: "Status berhasil diperbarui" });
    }
  );
});

// ========================================
// DELETE PENGAJUAN (Admin only)
// ========================================
router.delete("/:id", auth, (req, res) => {
  db.query("DELETE FROM pengajuanskhm WHERE id = ?", [req.params.id], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({
        message: "Gagal menghapus pengajuan",
        error: err.message,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Pengajuan tidak ditemukan" });
    }

    res.json({ message: "Pengajuan SKHM berhasil dihapus" });
  });
});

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

      console.log(`📤 Uploading sertifikat for pengajuan ID: ${id}`);
      console.log(`📄 File: ${file_sertifikat}`);

      // Update database: set file_sertifikat dan ubah status ke 'selesai'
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
              message: "Pengajuan tidak ditemukan",
            });
          }

          console.log(`✅ Sertifikat berhasil diupload untuk ID: ${id}`);

          res.json({
            message: "Sertifikat berhasil diupload dan status diubah menjadi selesai!",
            file_sertifikat,
            status: "selesai",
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

module.exports = router;
