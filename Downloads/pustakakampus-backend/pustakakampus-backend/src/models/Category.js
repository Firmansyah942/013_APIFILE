const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Category = sequelize.define('Category', {
  id_category: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nama_kategori: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  kode_rak: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  deskripsi: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
}, {
  tableName: 'categories',
  timestamps: false,
});

module.exports = Category;
