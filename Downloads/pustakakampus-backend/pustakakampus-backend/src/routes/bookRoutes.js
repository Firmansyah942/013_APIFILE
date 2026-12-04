const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Book, Category, Loan } = require('../models');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');
const { formatBook } = require('../utils/helpers');

// GET /api/v1/books
router.get('/', verifyToken, async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const categoryId = parseInt(req.query.category_id, 10);

    const where = {};
    if (!isNaN(categoryId) && categoryId > 0) {
      where.id_category = categoryId;
    }
    if (q) {
      where[Op.or] = [
        { judul: { [Op.iLike]: `%${q}%` } },
        { penulis: { [Op.iLike]: `%${q}%` } },
        { isbn: { [Op.iLike]: `%${q}%` } },
      ];
    }

    const books = await Book.findAll({
      where,
      include: [Category],
      order: [['id_book', 'DESC']],
    });

    return res.status(200).json(books.map(formatBook));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/v1/books/:id
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id, { include: [Category] });
    if (!book) return res.status(404).json({ message: 'Buku tidak ditemukan.' });
    return res.status(200).json(formatBook(book));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/v1/books
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const {
      id_category, isbn, judul, penulis, penerbit,
      tahun_terbit, stok_tersedia, cover_url, file_preview_url, sinopsis,
    } = req.body;

    if (!judul || !penulis || !isbn || stok_tersedia < 0) {
      return res.status(400).json({
        message: 'Judul, penulis, ISBN wajib diisi dan stok tidak boleh negatif.',
      });
    }

    const created = await Book.create({
      id_category,
      isbn: isbn.trim(),
      judul: judul.trim(),
      penulis: penulis.trim(),
      penerbit: (penerbit || '').trim(),
      tahun_terbit,
      stok_tersedia,
      cover_url: cover_url || null,
      file_preview_url: file_preview_url || null,
      sinopsis: sinopsis || null,
    });

    const fullBook = await Book.findByPk(created.id_book, { include: [Category] });
    return res.status(201).json(formatBook(fullBook));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PUT /api/v1/books/:id
router.put('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ message: 'Buku tidak ditemukan.' });

    const {
      id_category, isbn, judul, penulis, penerbit,
      tahun_terbit, stok_tersedia, cover_url, file_preview_url, sinopsis,
    } = req.body;

    if (stok_tersedia < 0) {
      return res.status(400).json({ message: 'Stok tersedia tidak boleh negatif.' });
    }

    await book.update({
      id_category,
      isbn: isbn.trim(),
      judul: judul.trim(),
      penulis: penulis.trim(),
      penerbit: (penerbit || '').trim(),
      tahun_terbit,
      stok_tersedia,
      cover_url: cover_url || null,
      file_preview_url: file_preview_url || null,
      sinopsis: sinopsis || null,
    });

    const fullBook = await Book.findByPk(book.id_book, { include: [Category] });
    return res.status(200).json(formatBook(fullBook));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// DELETE /api/v1/books/:id
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) return res.status(404).json({ message: 'Buku tidak ditemukan.' });

    const activeLoan = await Loan.findOne({
      where: {
        id_book: book.id_book,
        status: { [Op.ne]: 'DIKEMBALIKAN' },
      },
    });

    if (activeLoan) {
      return res.status(409).json({
        message: 'Buku sedang dipinjam dan tidak dapat dihapus sebelum dikembalikan.',
      });
    }

    await book.destroy();
    return res.status(200).json({
      success: true,
      message: 'Buku berhasil dihapus dari katalog.',
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
