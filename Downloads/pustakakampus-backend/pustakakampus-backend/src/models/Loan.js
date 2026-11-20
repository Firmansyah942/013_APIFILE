const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Loan = sequelize.define('Loan', {
  id_loan: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  id_user: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  id_book: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  tanggal_pinjam: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  tenggat_kembali: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  tanggal_kembali: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('DIPINJAM', 'DIKEMBALIKAN', 'TERLAMBAT'),
    defaultValue: 'DIPINJAM',
  },
  denda: {
    type: DataTypes.BIGINT,
    defaultValue: 0,
  },
}, {
  tableName: 'loans',
  timestamps: false,
});

module.exports = Loan;
