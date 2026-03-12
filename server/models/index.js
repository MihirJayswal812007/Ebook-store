const User = require('./User');
const Book = require('./Book');

// Set up associations
User.belongsToMany(Book, { through: 'UserPurchases', as: 'purchasedBooks', foreignKey: 'userId' });
Book.belongsToMany(User, { through: 'UserPurchases', foreignKey: 'bookId' });

module.exports = {
    User,
    Book
};
