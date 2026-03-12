const { Book } = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/db');

// @desc    Get all books with filtering, search, and pagination
// @route   GET /api/books
// @access  Public
const getBooks = async (req, res) => {
    try {
        const { category, search, page = 1, limit = 20 } = req.query;
        const where = {};

        if (category && category !== 'All') {
            where.category = { [Op.like]: `%${category}%` };
        }

        if (search) {
            where[Op.or] = [
                { title: { [Op.like]: `%${search}%` } },
                { author: { [Op.like]: `%${search}%` } },
                sequelize.where(
                    sequelize.fn('JSON_EXTRACT', sequelize.col('authors'), '$'),
                    { [Op.like]: `%${search}%` }
                ) // Simple JSON text search
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const { count: total, rows: books } = await Book.findAndCountAll({
            where,
            order: [['averageRating', 'DESC'], ['createdAt', 'DESC']],
            offset: skip,
            limit: parseInt(limit)
        });

        res.json({
            success: true,
            data: books,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit)),
                limit: parseInt(limit)
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get single book by ID
// @route   GET /api/books/:id
// @access  Public
const getBook = async (req, res) => {
    try {
        const book = await Book.findByPk(req.params.id);
        if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
        res.json({ success: true, data: book });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Create book (admin)
// @route   POST /api/books
// @access  Private/Admin
const createBook = async (req, res) => {
    try {
        const book = await Book.create(req.body);
        res.status(201).json({ success: true, data: book });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Update book
// @route   PUT /api/books/:id
// @access  Private/Admin
const updateBook = async (req, res) => {
    try {
        const book = await Book.findByPk(req.params.id);
        if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
        
        await book.update(req.body);
        res.json({ success: true, data: book });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Delete book
// @route   DELETE /api/books/:id
// @access  Private/Admin
const deleteBook = async (req, res) => {
    try {
        const book = await Book.findByPk(req.params.id);
        if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
        
        await book.destroy();
        res.json({ success: true, message: 'Book deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Get all unique categories
// @route   GET /api/books/categories
// @access  Public
const getCategories = async (req, res) => {
    try {
        const cats = await Book.findAll({
            attributes: [[sequelize.fn('DISTINCT', sequelize.col('category')), 'category']],
            raw: true
        });
        const categories = cats.map(c => c.category).filter(Boolean).sort();
        res.json({ success: true, data: ['All', ...categories] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = { getBooks, getBook, createBook, updateBook, deleteBook, getCategories };
