const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Book = sequelize.define('Book', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    googleBooksId: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    authors: {
        type: DataTypes.JSON, // Arrays of strings
        defaultValue: []
    },
    author: {
        type: DataTypes.STRING,
    },
    category: {
        type: DataTypes.STRING,
        defaultValue: 'General'
    },
    description: {
        type: DataTypes.TEXT('long'), // Text might be long
    },
    price: {
        type: DataTypes.FLOAT,
        defaultValue: 0
    },
    thumbnailUrl: {
        type: DataTypes.STRING,
        defaultValue: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600'
    },
    coverImage: {
        type: DataTypes.STRING,
    },
    publishedDate: {
        type: DataTypes.STRING,
        defaultValue: ''
    },
    pageCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    previewLink: {
        type: DataTypes.STRING,
        defaultValue: ''
    },
    averageRating: {
        type: DataTypes.FLOAT,
        defaultValue: () => parseFloat((Math.random() * 1.5 + 3.5).toFixed(1))
    },
    rating: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    }
}, {
    hooks: {
        beforeCreate: (book) => {
            if (!book.price) {
                book.price = parseFloat((Math.random() * 20 + 5).toFixed(2));
            }
        }
    }
});

Book.prototype.toJSON = function () {
    let values = Object.assign({}, this.get());
    values._id = values.id;
    values.cover = values.thumbnailUrl || values.coverImage || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600';
    return values;
};

module.exports = Book;
