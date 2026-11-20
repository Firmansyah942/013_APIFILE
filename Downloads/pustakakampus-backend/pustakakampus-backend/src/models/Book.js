const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Book = sequelize.define('Book', {
  id_book: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  id_category: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  isbn: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  judul: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  penulis: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  penerbit: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  tahun_terbit: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  stok_tersedia: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  cover_url: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  file_preview_url: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  sinopsis: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'books',
  timestamps: false,
});

module.exports = Book;
