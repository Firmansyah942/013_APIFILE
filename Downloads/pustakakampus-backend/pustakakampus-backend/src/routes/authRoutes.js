const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { User } = require('../models');
const { verifyToken } = require('../middleware/authMiddleware');
const { formatUser } = require('../utils/helpers');

function issueTokens(user) {
  const accessToken = jwt.sign(
    { id_user: user.id_user, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
  const refreshToken = jwt.sign(
    { id_user: user.id_user },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_in: 3600,
    user: formatUser(user),
  };
}

// POST /api/v1/auth/login
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ message: 'Identifier dan password wajib diisi.' });
    }

    const trimmed = identifier.trim();
    const user = await User.findOne({
      where: {
        [Op.or]: [
          { email: { [Op.iLike]: trimmed } },
          { nim_nidn: { [Op.iLike]: trimmed } },
        ],
      },
    });

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Email/NIM atau kata sandi salah.' });
    }

    if (!user.is_active) {
      return res.status(403).json({ message: 'Akun Anda dinonaktifkan oleh admin perpustakaan.' });
    }

    return res.status(200).json(issueTokens(user));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/v1/auth/register
router.post('/register', async (req, res) => {
  try {
    const { nim_nidn, nama_lengkap, email, password, role } = req.body;

    if (!nim_nidn || !nama_lengkap || !email || !password || password.length < 6) {
      return res.status(400).json({
        message: 'Lengkapi seluruh field wajib (password minimal 6 karakter).',
      });
    }

    const existing = await User.findOne({
      where: {
        [Op.or]: [
          { email: { [Op.iLike]: email.trim() } },
          { nim_nidn: { [Op.iLike]: nim_nidn.trim() } },
        ],
      },
    });

    if (existing) {
      return res.status(409).json({ message: 'NIM/NIDN atau email kampus sudah terdaftar.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      nim_nidn: nim_nidn.trim(),
      nama_lengkap: nama_lengkap.trim(),
      email: email.trim(),
      password_hash: hashedPassword,
      role: role === 'ADMIN' ? 'ADMIN' : 'USER',
      is_active: true,
    });

    return res.status(201).json(issueTokens(newUser));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/v1/auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const { refresh_token } = req.body;
    if (!refresh_token) {
      return res.status(400).json({ message: 'Refresh token wajib disertakan.' });
    }

    const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findByPk(decoded.id_user);

    if (!user || !user.is_active) {
      return res.status(401).json({ message: 'Pengguna tidak ditemukan atau tidak aktif.' });
    }

    return res.status(200).json(issueTokens(user));
  } catch (error) {
    return res.status(401).json({ message: 'Refresh token tidak valid atau kedaluwarsa.' });
  }
});

// GET /api/v1/auth/me
router.get('/me', verifyToken, async (req, res) => {
  return res.status(200).json(formatUser(req.user));
});

module.exports = router;
