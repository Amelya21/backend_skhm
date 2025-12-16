const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


// =========================
// REGISTER USER
// =========================
router.post("/register", (req, res) => {
  const { nama, email, password } = req.body;

  bcrypt.hash(password, 10, (err, hash) => {
    if (err) {
      console.error("Bcrypt hash error:", err);
      return res.status(500).json({ message: "Error hashing password" });
    }

    db.query(
      "INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, 'user')",
      [nama, email, hash],
      (err) => {
        if (err) {
          console.error("Database error:", err);
          return res.status(500).json({ message: "Database error", error: err.message });
        }
        res.json({ message: "Registrasi user berhasil" });
      }
    );
  });
});


// =========================
// LOGIN USER
// =========================
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: "Database error", error: err.message });
    }

    if (!result || result.length === 0)
      return res.status(401).json({ message: "Email tidak terdaftar" });

    const user = result[0];

    if (user.role !== "user")
      return res.status(403).json({ message: "Akun ini bukan untuk login user" });

    bcrypt.compare(password, user.password, (err, match) => {
      if (err) {
        console.error("Bcrypt error:", err);
        return res.status(500).json({ message: "Password comparison error" });
      }

      if (!match)
        return res.status(401).json({ message: "Password salah" });

      const token = jwt.sign({ id: user.id, role: user.role }, "TOKEN_SKHM_SECRET", {
        expiresIn: "1d",
      });

      res.json({ message: "Login user berhasil", token, role: user.role });
    });
  });
});


// =========================
// REGISTER ADMIN
// =========================
router.post("/register-admin", (req, res) => {
  const { nama, email, password } = req.body;

  bcrypt.hash(password, 10, (err, hash) => {
    if (err) {
      console.error("Bcrypt hash error:", err);
      return res.status(500).json({ message: "Error hashing password" });
    }

    db.query(
      "INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, 'admin')",
      [nama, email, hash],
      (err) => {
        if (err) {
          console.error("Database error:", err);
          return res.status(500).json({ message: "Database error", error: err.message });
        }

        res.json({ message: "Registrasi admin berhasil" });
      }
    );
  });
});


// =========================
// LOGIN ADMIN
// =========================
router.post("/login-admin", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: "Database error", error: err.message });
    }

    if (!result || result.length === 0)
      return res.status(401).json({ message: "Email admin tidak ditemukan" });

    const user = result[0];

    if (user.role !== "admin")
      return res.status(403).json({ message: "Akun ini bukan admin" });

    bcrypt.compare(password, user.password, (err, match) => {
      if (err) {
        console.error("Bcrypt error:", err);
        return res.status(500).json({ message: "Password comparison error" });
      }

      if (!match)
        return res.status(401).json({ message: "Password salah" });

      const token = jwt.sign({ id: user.id, role: "admin" }, "TOKEN_SKHM_SECRET", {
        expiresIn: "1d",
      });

      res.json({
        message: "Login admin berhasil",
        token,
        role: "admin"
      });
    });
  });
});


module.exports = router;
