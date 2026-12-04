const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Category, Book } = require('../models');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

// GET /api/v1/categories
router.get('/', verifyToken, async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const where = q
      ? {
          [Op.or]: [
            { nama_kategori: { [Op.iLike]: `%${q}%` } },
            { kode_rak: { [Op.iLike]: `%${q}%` } },
          ],
        }
      : {};

    const categories = await Category.findAll({
      where,
      include: [{ model: Book, attributes: ['id_book'] }],
      order: [['id_category', 'ASC']],
    });

    const formatted = categories.map((cat) => ({
      id_category: cat.id_category,
      nama_kategori: cat.nama_kategori,
      kode_rak: cat.kode_rak,
      deskripsi: cat.deskripsi,
      jumlah_koleksi: cat.Books ? cat.Books.length : 0,
    }));

    return res.status(200).json(formatted);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/v1/categories
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { nama_kategori, kode_rak, deskripsi } = req.body;
    if (!nama_kategori || !kode_rak) {
      return res.status(400).json({ message: 'Nama kategori dan kode rak wajib diisi.' });
    }

    const created = await Category.create({
      nama_kategori: nama_kategori.trim(),
      kode_rak: kode_rak.trim().toUpperCase(),
      deskripsi: (deskripsi || '').trim(),
    });

    return res.status(201).json({
      id_category: created.id_category,
      nama_kategori: created.nama_kategori,
      kode_rak: created.kode_rak,
      deskripsi: created.deskripsi,
      jumlah_koleksi: 0,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PUT /api/v1/categories/:id
router.put('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const cat = await Category.findByPk(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });

    const { nama_kategori, kode_rak, deskripsi } = req.body;
    await cat.update({
      nama_kategori: nama_kategori.trim(),
      kode_rak: kode_rak.trim().toUpperCase(),
      deskripsi: (deskripsi || '').trim(),
    });

    const count = await Book.count({ where: { id_category: cat.id_category } });
    return res.status(200).json({
      id_category: cat.id_category,
      nama_kategori: cat.nama_kategori,
      kode_rak: cat.kode_rak,
      deskripsi: cat.deskripsi,
      jumlah_koleksi: count,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// DELETE /api/v1/categories/:id
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const cat = await Category.findByPk(req.params.id);
    if (!cat) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });

    const bookCount = await Book.count({ where: { id_category: cat.id_category } });
    if (bookCount > 0) {
      return res.status(409).json({
        message: 'Kategori masih memiliki koleksi buku. Pindahkan atau hapus buku terlebih dahulu.',
      });
    }

    await cat.destroy();
    return res.status(200).json({
      success: true,
      message: 'Kategori berhasil dihapus.',
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
