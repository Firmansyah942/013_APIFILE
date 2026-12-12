const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { sequelize } = require('./models');
const { seedInitialData } = require('./utils/seeder');

const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const loanRoutes = require('./routes/loanRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'OK', message: 'Pustaka Kampus API Server is running' });
});

// Routes sesuai kontrak Retrofit LibraryApiService.kt (/api/v1/...)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/books', bookRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/loans', loanRoutes);
app.use('/api/v1/users', userRoutes);

const PORT = parseInt(process.env.PORT || '8080', 10);

sequelize
  .sync({ alter: true })
  .then(async () => {
    console.log('PostgreSQL database connected & synced successfully.');
    await seedInitialData();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server Pustaka Kampus berjalan di http://0.0.0.0:${PORT}/api/v1/`);
    });
  })
  .catch((err) => {
    console.error('Gagal terhubung ke database PostgreSQL:', err);
  });
