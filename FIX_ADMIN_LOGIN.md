# 🔧 Perbaikan Login Admin - Frontend

## ❌ Masalah

Frontend mengirim request ke endpoint yang salah:
- **Frontend:** `/auth/admin/login`
- **Backend:** `/auth/login-admin`

## ✅ Solusi

Update file `AdminAuth.jsx` dengan endpoint yang benar:

```javascript
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import "../../styles/AdminAuth.css";

export default function AdminAuth() {
    const navigate = useNavigate();
    const [mode, setMode] = useState("login"); // login or register
    const [formData, setFormData] = useState({
        nama: "",  // ← UBAH dari "name" ke "nama"
        email: "",
        password: ""
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (mode === "login") {
                // ✅ PERBAIKAN: Endpoint yang benar
                const res = await api.post("/auth/login-admin", {
                    email: formData.email,
                    password: formData.password
                });
                
                localStorage.setItem("token", res.data.token);
                localStorage.setItem("role", res.data.role);
                alert("Login admin berhasil!");
                navigate("/admin");
            } else {
                // ✅ PERBAIKAN: Endpoint yang benar + field "nama"
                await api.post("/auth/register-admin", {
                    nama: formData.nama,  // ← Backend expect "nama", bukan "name"
                    email: formData.email,
                    password: formData.password
                });
                alert("Registrasi admin berhasil! Silakan login.");
                setMode("login");
                setFormData({ nama: "", email: "", password: "" });
            }
        } catch (error) {
            console.error("Error:", error);
            alert(error.response?.data?.message || "Terjadi kesalahan!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-auth-page">
            {/* Navbar */}
            <nav className="admin-navbar">
                <div className="navbar-content">
                    <div className="navbar-brand">
                        <div className="brand-icon">🏛️</div>
                        <div className="brand-text">
                            <h1>SKHM Online</h1>
                            <p>LAYANAN PERTANAHAN</p>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="admin-container">
                <div className="admin-card">
                    <div className="admin-header">
                        <div className="admin-icon">🔐</div>
                        <h2>{mode === "login" ? "Masuk Admin" : "Daftar Admin"}</h2>
                        <p>
                            {mode === "login"
                                ? "Silakan masuk untuk mengakses panel admin"
                                : "Daftarkan akun admin baru"
                            }
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="admin-form">
                        {mode === "register" && (
                            <div className="form-group">
                                <label>Nama Lengkap</label>
                                <input
                                    type="text"
                                    name="nama"  {/* ← UBAH dari "name" ke "nama" */}
                                    value={formData.nama}
                                    onChange={handleChange}
                                    placeholder="Masukkan nama lengkap"
                                    required
                                />
                            </div>
                        )}

                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="contoh: admin@skhm.go.id"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                required
                                minLength="6"
                            />
                            {mode === "register" && (
                                <small style={{ color: '#94a3b8', fontSize: '12px' }}>
                                    Minimal 6 karakter
                                </small>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="btn-admin-submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Memproses..."
                                : mode === "login"
                                    ? "Masuk sebagai Admin"
                                    : "Daftar Admin"
                            }
                        </button>

                        <div className="admin-footer">
                            {mode === "login" ? (
                                <p>
                                    Belum punya akun admin?{" "}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMode("register");
                                            setFormData({ nama: "", email: "", password: "" });
                                        }}
                                        className="link-button"
                                    >
                                        Daftar Sekarang
                                    </button>
                                </p>
                            ) : (
                                <p>
                                    Sudah punya akun?{" "}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMode("login");
                                            setFormData({ nama: "", email: "", password: "" });
                                        }}
                                        className="link-button"
                                    >
                                        Masuk
                                    </button>
                                </p>
                            )}
                        </div>
                    </form>
                </div>
            </div>

            {/* Footer */}
            <footer className="admin-footer-bar">
                <p>© 2025 Sistem Informasi SKHM. All rights reserved.</p>
            </footer>
        </div>
    );
}
```

---

## 📝 Perubahan yang Dilakukan

### 1. **Endpoint Login Admin**
```javascript
// ❌ SALAH
const res = await api.post("/auth/admin/login", { ... });

// ✅ BENAR
const res = await api.post("/auth/login-admin", { ... });
```

### 2. **Endpoint Register Admin**
```javascript
// ❌ SALAH
await api.post("/auth/admin/register", formData);

// ✅ BENAR
await api.post("/auth/register-admin", {
    nama: formData.nama,  // Backend expect "nama"
    email: formData.email,
    password: formData.password
});
```

### 3. **Field Name → Nama**
```javascript
// ❌ SALAH
const [formData, setFormData] = useState({
    name: "",  // ← Backend tidak recognize "name"
    email: "",
    password: ""
});

// ✅ BENAR
const [formData, setFormData] = useState({
    nama: "",  // ← Backend expect "nama"
    email: "",
    password: ""
});
```

---

## 🔍 Backend Endpoints (Referensi)

| Endpoint | Method | Body | Response |
|----------|--------|------|----------|
| `/auth/register` | POST | `{ nama, email, password }` | User registration |
| `/auth/login` | POST | `{ email, password }` | User login |
| `/auth/register-admin` | POST | `{ nama, email, password }` | Admin registration |
| `/auth/login-admin` | POST | `{ email, password }` | Admin login |

---

## ✅ Testing

Setelah update frontend:

1. **Login Admin:**
   - Email: `admin2@skhm.com`
   - Password: `123456`
   - Endpoint: `POST /auth/login-admin`

2. **Register Admin Baru:**
   - Nama: `Admin Baru`
   - Email: `admin3@skhm.com`
   - Password: `123456`
   - Endpoint: `POST /auth/register-admin`

---

## 🐛 Debugging

Jika masih error, cek:

1. **Console Browser (F12):**
   - Lihat request yang dikirim
   - Cek endpoint URL
   - Cek request body

2. **Network Tab:**
   - Lihat request headers
   - Lihat response dari server

3. **Terminal Backend:**
   - Cek log error
   - Pastikan server running di port 5000

---

## 📊 Request/Response Example

### Login Admin Request:
```javascript
POST http://localhost:5000/api/auth/login-admin
Content-Type: application/json

{
  "email": "admin2@skhm.com",
  "password": "123456"
}
```

### Login Admin Response (Success):
```json
{
  "message": "Login admin berhasil",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "admin"
}
```

### Login Admin Response (Error):
```json
{
  "message": "Email admin tidak ditemukan"
}
```

atau

```json
{
  "message": "Password salah"
}
```

---

**Setelah update kode frontend, coba login lagi!** 🚀
