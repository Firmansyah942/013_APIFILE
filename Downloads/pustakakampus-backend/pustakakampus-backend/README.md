# Pustaka Kampus Backend API (Node.js + Express + Sequelize + PostgreSQL)

Backend REST API lengkap yang disesuaikan 100% dengan kontrak model JSON dan endpoint `LibraryApiService.kt` pada aplikasi Android **Pustaka Kampus**.

## Akun Bawaan (Otomatis dibuat saat pertama kali dijalankan)
- **Admin:** `admin@kampus.ac.id` | Password: `admin123`
- **Mahasiswa:** `mahasiswa@kampus.ac.id` | Password: `mhs123`

## Langkah Menjalankan di VS Code
1. Buat database kosong di PostgreSQL (via pgAdmin atau psql) bernama `pustakakampus_db`.
2. Salin file `.env.example` menjadi `.env`, lalu sesuaikan `DB_PASSWORD` PostgreSQL Anda.
3. Buka terminal di VS Code dan jalankan:
   ```bash
   npm install
   npm run dev
   ```
4. Server akan berjalan di port `8080` dengan prefix `/api/v1/`.
