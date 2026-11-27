function todayDate() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function addDaysToToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function daysBetween(startStr, endStr) {
  if (!startStr || !endStr) return 0;
  const start = new Date(`${startStr}T00:00:00Z`);
  const end = new Date(`${endStr}T00:00:00Z`);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
  return Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

function formatUser(user) {
  const plain = user.get ? user.get({ plain: true }) : user;
  let createdAtStr = '';
  if (plain.created_at instanceof Date) {
    createdAtStr = plain.created_at.toISOString().split('T')[0];
  } else if (typeof plain.created_at === 'string') {
    createdAtStr = plain.created_at.split('T')[0];
  }
  return {
    id_user: plain.id_user,
    nim_nidn: plain.nim_nidn,
    nama_lengkap: plain.nama_lengkap,
    email: plain.email,
    password_hash: null,
    role: plain.role,
    foto_profil_url: plain.foto_profil_url || null,
    is_active: plain.is_active,
    created_at: createdAtStr,
  };
}

function formatBook(book) {
  const plain = book.get ? book.get({ plain: true }) : book;
  const cat = plain.Category || {};
  return {
    id_book: plain.id_book,
    id_category: plain.id_category,
    nama_kategori: cat.nama_kategori || 'Umum',
    kode_rak: cat.kode_rak || '-',
    isbn: plain.isbn,
    judul: plain.judul,
    penulis: plain.penulis,
    penerbit: plain.penerbit,
    tahun_terbit: plain.tahun_terbit,
    stok_tersedia: plain.stok_tersedia,
    cover_url: plain.cover_url || null,
    file_preview_url: plain.file_preview_url || null,
    sinopsis: plain.sinopsis || null,
  };
}

function formatLoan(loan) {
  const plain = loan.get ? loan.get({ plain: true }) : loan;
  const user = plain.User || {};
  const book = plain.Book || {};
  const cat = book.Category || {};
  const today = todayDate();

  let status = plain.status;
  let denda = Number(plain.denda || 0);

  if (status !== 'DIKEMBALIKAN' && daysBetween(plain.tenggat_kembali, today) > 0) {
    status = 'TERLAMBAT';
    denda = daysBetween(plain.tenggat_kembali, today) * 2000;
  }

  return {
    id_loan: plain.id_loan,
    id_user: plain.id_user,
    id_book: plain.id_book,
    nama_peminjam: user.nama_lengkap || `Pengguna #${plain.id_user}`,
    nim_peminjam: user.nim_nidn || '-',
    judul_buku: book.judul || `Buku #${plain.id_book}`,
    isbn_buku: book.isbn || '-',
    kode_rak: cat.kode_rak || '-',
    tanggal_pinjam: plain.tanggal_pinjam,
    tenggat_kembali: plain.tenggat_kembali,
    tanggal_kembali: plain.tanggal_kembali || null,
    status,
    denda,
  };
}

module.exports = {
  todayDate,
  addDaysToToday,
  daysBetween,
  formatUser,
  formatBook,
  formatLoan,
};
