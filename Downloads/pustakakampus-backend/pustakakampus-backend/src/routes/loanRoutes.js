const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Loan, Book, Category, User } = require('../models');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');
const { todayDate, addDaysToToday, daysBetween, formatLoan } = require('../utils/helpers');

// GET /api/v1/loans
router.get('/', verifyToken, async (req, res) => {
  try {
    const q = (req.query.q || '').trim().toLowerCase();
    const statusFilter = (req.query.status || '').trim().toUpperCase();

    const where = req.user.role === 'ADMIN' ? {} : { id_user: req.user.id_user };

    const loans = await Loan.findAll({
      where,
      include: [
        { model: User },
        { model: Book, include: [Category] },
      ],
      order: [['id_loan', 'DESC']],
    });

    const formatted = loans
      .map(formatLoan)
      .filter((loan) => {
        const matchStatus =
          !statusFilter || statusFilter === 'SEMUA' || loan.status === statusFilter;
        const matchQ =
          !q ||
          loan.nama_peminjam.toLowerCase().includes(q) ||
          loan.judul_buku.toLowerCase().includes(q) ||
          loan.status.toLowerCase().includes(q);
        return matchStatus && matchQ;
      });

    return res.status(200).json(formatted);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/v1/loans
router.post('/', verifyToken, async (req, res) => {
  try {
    const { id_book, durasi_hari } = req.body;
    const book = await Book.findByPk(id_book);
    if (!book) return res.status(404).json({ message: 'Buku tidak ditemukan.' });
    if (book.stok_tersedia <= 0) {
      return res.status(409).json({ message: 'Stok buku sedang kosong.' });
    }

    const existing = await Loan.findOne({
      where: {
        id_user: req.user.id_user,
        id_book: book.id_book,
        status: { [Op.ne]: 'DIKEMBALIKAN' },
      },
    });
    if (existing) {
      return res.status(409).json({ message: 'Anda sedang meminjam buku yang sama.' });
    }

    const durasi = Math.min(Math.max(parseInt(durasi_hari, 10) || 7, 1), 30);
    await book.update({ stok_tersedia: book.stok_tersedia - 1 });

    const created = await Loan.create({
      id_user: req.user.id_user,
      id_book: book.id_book,
      tanggal_pinjam: todayDate(),
      tenggat_kembali: addDaysToToday(durasi),
      tanggal_kembali: null,
      status: 'DIPINJAM',
      denda: 0,
    });

    const fullLoan = await Loan.findByPk(created.id_loan, {
      include: [{ model: User }, { model: Book, include: [Category] }],
    });
    return res.status(201).json(formatLoan(fullLoan));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PUT /api/v1/loans/:id/return
router.put('/:id/return', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const loan = await Loan.findByPk(req.params.id);
    if (!loan) return res.status(404).json({ message: 'Transaksi peminjaman tidak ditemukan.' });
    if (loan.status === 'DIKEMBALIKAN') {
      return res.status(409).json({ message: 'Buku sudah dikembalikan sebelumnya.' });
    }

    const returnDate =
      req.body && req.body.tanggal_kembali && req.body.tanggal_kembali.trim()
        ? req.body.tanggal_kembali.trim()
        : todayDate();

    const lateDays = Math.max(daysBetween(loan.tenggat_kembali, returnDate), 0);
    const fine = lateDays * 2000;

    await loan.update({
      tanggal_kembali: returnDate,
      status: 'DIKEMBALIKAN',
      denda: fine,
    });

    const book = await Book.findByPk(loan.id_book);
    if (book) {
      await book.update({ stok_tersedia: book.stok_tersedia + 1 });
    }

    const fullLoan = await Loan.findByPk(loan.id_loan, {
      include: [{ model: User }, { model: Book, include: [Category] }],
    });
    return res.status(200).json(formatLoan(fullLoan));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// DELETE /api/v1/loans/:id
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const loan = await Loan.findByPk(req.params.id);
    if (!loan) return res.status(404).json({ message: 'Transaksi tidak ditemukan.' });

    if (req.user.role !== 'ADMIN' && loan.id_user !== req.user.id_user) {
      return res.status(403).json({
        message: 'Anda tidak memiliki izin membatalkan transaksi ini.',
      });
    }

    if (loan.status !== 'DIKEMBALIKAN') {
      const book = await Book.findByPk(loan.id_book);
      if (book) {
        await book.update({ stok_tersedia: book.stok_tersedia + 1 });
      }
    }

    await loan.destroy();
    return res.status(200).json({
      success: true,
      message: 'Transaksi peminjaman berhasil dibatalkan/dihapus.',
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
