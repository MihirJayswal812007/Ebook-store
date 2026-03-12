import { useState, useEffect, useCallback } from 'react';
import { fetchBooks, fetchBookById, fetchCategories } from '../services/api';
import { dummyBooks, categories as dummyCategories } from '../data/dummyData';

/**
 * Hook for fetching a paginated, filtered list of books.
 * Falls back to dummyBooks if the API is unavailable.
 */
export const useBooks = ({ category = 'All', search = '', page = 1 } = {}) => {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });
    const [usingFallback, setUsingFallback] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = { page, limit: 20 };
            if (category && category !== 'All') params.category = category;
            if (search) params.search = search;

            const res = await fetchBooks(params);
            if (res.success && res.data.length > 0) {
                setBooks(res.data);
                setPagination(res.pagination);
                setUsingFallback(false);
            } else {
                throw new Error('No data from API');
            }
        } catch {
            // Graceful fallback to local dummy data
            setUsingFallback(true);
            let filtered = dummyBooks;
            if (category && category !== 'All') {
                filtered = filtered.filter(b => b.category === category);
            }
            if (search) {
                const q = search.toLowerCase();
                filtered = filtered.filter(b =>
                    b.title.toLowerCase().includes(q) || b.author?.toLowerCase().includes(q)
                );
            }
            setBooks(filtered);
            setPagination({ total: filtered.length, pages: 1, page: 1 });
        } finally {
            setLoading(false);
        }
    }, [category, search, page]);

    useEffect(() => { load(); }, [load]);

    return { books, loading, error, pagination, usingFallback, refetch: load };
};

/**
 * Hook for fetching a single book by ID.
 * Falls back to dummyBooks if the API is unavailable.
 */
export const useBook = (id) => {
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!id) return;
        setLoading(true);
        fetchBookById(id)
            .then(res => {
                if (res.success) setBook(res.data);
                else throw new Error('Not found');
            })
            .catch(() => {
                // Fallback: try to find in dummy data
                const found = dummyBooks.find(b => b._id === id);
                setBook(found || dummyBooks[0]);
            })
            .finally(() => setLoading(false));
    }, [id]);

    return { book, loading, error };
};

/**
 * Hook for fetching available categories from the API.
 */
export const useCategories = () => {
    const [categories, setCategories] = useState(dummyCategories);
    useEffect(() => {
        fetchCategories()
            .then(res => { if (res.success && res.data?.length) setCategories(res.data); })
            .catch(() => { }); // stay with dummy categories on error
    }, []);
    return categories;
};
