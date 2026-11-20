const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Book = require('./Book');
const Loan = require('./Loan');

Category.hasMany(Book, { foreignKey: 'id_category', onDelete: 'RESTRICT' });
Book.belongsTo(Category, { foreignKey: 'id_category' });

User.hasMany(Loan, { foreignKey: 'id_user', onDelete: 'RESTRICT' });
Loan.belongsTo(User, { foreignKey: 'id_user' });

Book.hasMany(Loan, { foreignKey: 'id_book', onDelete: 'RESTRICT' });
Loan.belongsTo(Book, { foreignKey: 'id_book' });

module.exports = {
  sequelize,
  User,
  Category,
  Book,
  Loan,
};
