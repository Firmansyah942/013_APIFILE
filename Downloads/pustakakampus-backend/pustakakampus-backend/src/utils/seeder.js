const bcrypt = require('bcryptjs');
const { User, Category, Book, Loan } = require('../models');
const { addDaysToToday } = require('./helpers');

async function seedInitialData() {
  const userCount = await User.count();
  if (userCount > 0) return;

  console.log('Mengisi data awal (seed) untuk Pustaka Kampus...');

  const adminPass = await bcrypt.hash('admin123', 10);
  const mhsPass = await bcrypt.hash('mhs123', 10);

  const users = await User.bulkCreate([
    {
      nim_nidn: '1988041201',
      nama_lengkap: 'Dr. Ratna Sari, M.Kom.',
      email: 'admin@kampus.ac.id',
      password_hash: adminPass,
      role: 'ADMIN',
      is_active: true,
    },
    {
      nim_nidn: '2201501042',
      nama_lengkap: 'Bagas Pratama',
      email: 'mahasiswa@kampus.ac.id',
      password_hash: mhsPass,
      role: 'USER',
      is_active: true,
    },
    {
      nim_nidn: '2201501089',
      nama_lengkap: 'Nadia Putri Lestari',
      email: 'nadia.putri@kampus.ac.id',
      password_hash: mhsPass,
      role: 'USER',
      is_active: true,
    },
  ]);

  const categories = await Category.bulkCreate([
    {
      nama_kategori: 'Ilmu Komputer & AI',
      kode_rak: 'RAK-A01',
      deskripsi: 'Pemrograman, basis data, rekayasa perangkat lunak, dan kecerdasan buatan.',
    },
    {
      nama_kategori: 'Ekonomi & Manajemen',
      kode_rak: 'RAK-B02',
      deskripsi: 'Akuntansi, manajemen strategis, dan ekonomi digital.',
    },
    {
      nama_kategori: 'Sains & Matematika',
      kode_rak: 'RAK-C01',
      deskripsi: 'Kalkulus lanjut, statistika terapan, dan metode numerik.',
    },
    {
      nama_kategori: 'Metodologi Riset',
      kode_rak: 'RAK-D03',
      deskripsi: 'Panduan penulisan ilmiah, tugas akhir, dan sitasi akademik.',
    },
  ]);

  const books = await Book.bulkCreate([
    {
      id_category: categories[0].id_category,
      isbn: '978-602-6232-11-4',
      judul: 'Arsitektur Perangkat Lunak Modern & Clean Code',
      penulis: 'Prof. Hendra Wijaya',
      penerbit: 'Penerbit Informatika Nusantara',
      tahun_terbit: 2024,
      stok_tersedia: 6,
      sinopsis: 'Membahas prinsip SOLID, pola MVVM, Clean Architecture, serta desain REST API yang skalabel untuk aplikasi mobile dan web.',
    },
    {
      id_category: categories[0].id_category,
      isbn: '978-623-01-1942-8',
      judul: 'Basis Data Relasional: MySQL & PostgreSQL Lanjut',
      penulis: 'Dr. Andi Kurniawan',
      penerbit: 'Andi Publisher Yogyakarta',
      tahun_terbit: 2023,
      stok_tersedia: 4,
      sinopsis: 'Panduan normalisasi skema, optimasi indeks B-Tree, transaksi ACID, serta integrasi backend REST API.',
    },
    {
      id_category: categories[1].id_category,
      isbn: '978-602-453-812-1',
      judul: 'Manajemen Inovasi & Transformasi Digital Kampus',
      penulis: 'Dr. Sinta Maharani, M.B.A.',
      penerbit: 'Salemba Empat',
      tahun_terbit: 2024,
      stok_tersedia: 5,
      sinopsis: 'Analisis strategis adopsi sistem informasi modern pada institusi pendidikan tinggi dan bisnis.',
    },
    {
      id_category: categories[2].id_category,
      isbn: '978-979-29-6541-3',
      judul: 'Statistika Terapan untuk Riset Sains & Teknik',
      penulis: 'Dr. Budi Santoso, M.Si.',
      penerbit: 'Erlangga Akademik',
      tahun_terbit: 2022,
      stok_tersedia: 3,
      sinopsis: 'Pengujian hipotesis, analisis regresi multivariat, dan pemodelan probabilistik untuk penelitian sarjana.',
    },
    {
      id_category: categories[3].id_category,
      isbn: '978-602-217-990-2',
      judul: 'Metodologi Penelitian Kualitatif & Kuantitatif',
      penulis: 'Prof. Diah Ayuningtyas',
      penerbit: 'Rajawali Pers',
      tahun_terbit: 2025,
      stok_tersedia: 8,
      sinopsis: 'Langkah sistematis menyusun proposal skripsi, tinjauan pustaka, dan validasi instrumen penelitian.',
    },
  ]);

  await Loan.bulkCreate([
    {
      id_user: users[1].id_user,
      id_book: books[0].id_book,
      tanggal_pinjam: addDaysToToday(-3),
      tenggat_kembali: addDaysToToday(4),
      tanggal_kembali: null,
      status: 'DIPINJAM',
      denda: 0,
    },
    {
      id_user: users[1].id_user,
      id_book: books[3].id_book,
      tanggal_pinjam: addDaysToToday(-12),
      tenggat_kembali: addDaysToToday(-2),
      tanggal_kembali: null,
      status: 'TERLAMBAT',
      denda: 4000,
    },
  ]);

  console.log('Data awal berhasil ditambahkan.');
}

module.exports = { seedInitialData };
