const axios = require('axios');

const GOOGLE_BOOKS_API = 'https://www.googleapis.com/books/v1/volumes';
const API_KEY = process.env.GOOGLE_BOOKS_API_KEY;

/**
 * Normalizes a Google Books API volume item into our Book schema format
 */
const normalizeBook = (item, category) => {
    const info = item.volumeInfo || {};
    const thumbnail = (info.imageLinks?.extraLarge ||
        info.imageLinks?.large ||
        info.imageLinks?.medium ||
        info.imageLinks?.thumbnail || '')
        .replace('http://', 'https://'); // force HTTPS

    const authors = info.authors || ['Unknown Author'];
    const price = parseFloat((Math.random() * 20 + 5).toFixed(2));

    return {
        googleBooksId: item.id,
        title: info.title || 'Untitled',
        authors,
        author: authors[0],
        category: category,
        description: info.description || info.subtitle || 'No description available.',
        thumbnailUrl: thumbnail || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600',
        coverImage: thumbnail,
        publishedDate: info.publishedDate || '',
        pageCount: info.pageCount || 0,
        previewLink: info.previewLink || info.infoLink || '',
        averageRating: info.averageRating || parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
        rating: info.averageRating || parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)),
        price,
    };
};

/**
 * Fetches books for a given query/category from Google Books API
 * Returns normalized book objects ready to insert into MongoDB
 */
const fetchBooksForCategory = async (query, category, maxResults = 20) => {
    if (!API_KEY) {
        console.warn('[GoogleBooks] No API key set – skipping API fetch');
        return [];
    }

    try {
        const response = await axios.get(GOOGLE_BOOKS_API, {
            params: {
                q: `subject:${query}`,
                key: API_KEY,
                maxResults,
                orderBy: 'relevance',
                printType: 'books',
                langRestrict: 'en',
            },
            timeout: 10000,
        });

        const items = response.data.items || [];
        return items
            .filter(item => item.volumeInfo?.imageLinks) // only books with covers
            .map(item => normalizeBook(item, category));

    } catch (error) {
        console.error(`[GoogleBooks] Failed to fetch "${query}":`, error.message);
        return [];
    }
};

module.exports = { fetchBooksForCategory };
