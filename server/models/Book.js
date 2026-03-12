const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
    googleBooksId: {
        type: String,
        unique: true,
        sparse: true
    },
    title: {
        type: String,
        required: [true, 'Please add a title']
    },
    authors: {
        type: [String],
        default: []
    },
    // backward-compat
    author: {
        type: String,
    },
    category: {
        type: String,
        default: 'General'
    },
    description: {
        type: String,
        default: ''
    },
    price: {
        type: Number,
        default: () => parseFloat((Math.random() * 20 + 5).toFixed(2))
    },
    thumbnailUrl: {
        type: String,
        default: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600'
    },
    coverImage: {
        type: String,
    },
    publishedDate: {
        type: String,
        default: ''
    },
    pageCount: {
        type: Number,
        default: 0
    },
    previewLink: {
        type: String,
        default: ''
    },
    averageRating: {
        type: Number,
        default: () => parseFloat((Math.random() * 1.5 + 3.5).toFixed(1))
    },
    rating: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Virtual: unified cover for frontend
bookSchema.virtual('cover').get(function () {
    return this.thumbnailUrl || this.coverImage || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600';
});

bookSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Book', bookSchema);
