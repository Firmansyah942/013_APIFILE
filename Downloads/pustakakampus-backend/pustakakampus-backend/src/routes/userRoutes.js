const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User, Loan } = require('../models');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');
const { formatUser } = require('../utils/helpers');

// GET /api/v1/users
router.get('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const where = q
      ? {
          [Op.or]: [
            { nim_nidn: { [Op.iLike]: `%${q}%` } },
            { nama_lengkap: { [Op.iLike]: `%${q}%` } },
            { email: { [Op.iLike]: `%${q}%` } },
          ],
        }
      : {};

    const users = await User.findAll({
      where,
      order: [['id_user', 'ASC']],
    });

    return res.status(200).json(users.map(formatUser));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/v1/users
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { nim_nidn, nama_lengkap, email, password, role, is_active } = req.body;
    if (!nim_nidn || !nama_lengkap || !email) {
      return res.status(400).json({ message: 'NIM/NIDN, nama lengkap, dan email wajib diisi.' });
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
      return res.status(409).json({ message: 'NIM/NIDN atau email sudah digunakan.' });
    }

    const rawPass = password && password.trim() ? password.trim() : 'kampus123';
    const hashedPassword = await bcrypt.hash(rawPass, 10);

    const created = await User.create({
      nim_nidn: nim_nidn.trim(),
      nama_lengkap: nama_lengkap.trim(),
      email: email.trim(),
      password_hash: hashedPassword,
      role: role === 'ADMIN' ? 'ADMIN' : 'USER',
      is_active: is_active !== undefined ? is_active : true,
    });

    return res.status(201).json(formatUser(created));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PUT /api/v1/users/:id
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (req.user.role !== 'ADMIN' && req.user.id_user !== id) {
      return res.status(403).json({
        message: 'Tidak memiliki izin memperbarui profil pengguna lain.',
      });
    }

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'Anggota tidak ditemukan.' });

    const { nim_nidn, nama_lengkap, email, password, role, is_active } = req.body;

    const updates = {
      nim_nidn: nim_nidn ? nim_nidn.trim() : user.nim_nidn,
      nama_lengkap: nama_lengkap ? nama_lengkap.trim() : user.nama_lengkap,
      email: email ? email.trim() : user.email,
      role: req.user.role === 'ADMIN' && role ? role : user.role,
      is_active: req.user.role === 'ADMIN' && is_active !== undefined ? is_active : user.is_active,
    };

    if (password && password.trim()) {
      updates.password_hash = await bcrypt.hash(password.trim(), 10);
    }

    await user.update(updates);
    return res.status(200).json(formatUser(user));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// DELETE /api/v1/users/:id
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (id === req.user.id_user) {
      return res.status(409).json({
        message: 'Anda tidak dapat menghapus akun Admin yang sedang aktif.',
      });
    }

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'Anggota tidak ditemukan.' });

    const activeLoan = await Loan.findOne({
      where: {
        id_user: id,
        status: { [Op.ne]: 'DIKEMBALIKAN' },
      },
    });
    if (activeLoan) {
      return res.status(409).json({
        message: 'Anggota masih memiliki tanggungan peminjaman aktif.',
      });
    }

    await user.destroy();
    return res.status(200).json({
      success: true,
      message: 'Akun anggota berhasil dihapus.',
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
