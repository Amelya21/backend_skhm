const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const header = req.header("Authorization");
  if (!header) return res.status(401).json({ message: "Token tidak ditemukan" });

  const token = header.replace("Bearer ", "");

  try {
    const decoded = jwt.verify(token, "TOKEN_SKHM_SECRET");
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: "Token tidak valid" });
  }
};
