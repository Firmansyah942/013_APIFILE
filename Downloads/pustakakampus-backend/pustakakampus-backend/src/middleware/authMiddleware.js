const jwt = require('jsonwebtoken');
const { User } = require('../models');

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        error: 'Sesi JWT tidak valid atau telah kedaluwarsa.',
        message: 'Sesi JWT tidak valid atau telah kedaluwarsa.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id_user);

    if (!user || !user.is_active) {
      return res.status(401).json({
        error: 'Pengguna tidak ditemukan atau akun dinonaktifkan.',
        message: 'Pengguna tidak ditemukan atau akun dinonaktifkan.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      error: 'Sesi JWT tidak valid atau telah kedaluwarsa.',
      message: 'Sesi JWT tidak valid atau telah kedaluwarsa.',
    });
  }
};

const verifyAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    return next();
  }
  return res.status(403).json({
    error: 'Akses ditolak. Hanya Admin perpustakaan yang diizinkan.',
    message: 'Akses ditolak. Hanya Admin perpustakaan yang diizinkan.',
  });
};

module.exports = { verifyToken, verifyAdmin };
