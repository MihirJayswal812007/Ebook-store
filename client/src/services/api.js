import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: `${API_BASE}/api`,
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
});

// Attach auth token if present
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('ebook_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Books
export const fetchBooks = (params = {}) =>
    api.get('/books', { params }).then(r => r.data);

export const fetchBookById = (id) =>
    api.get(`/books/${id}`).then(r => r.data);

export const fetchCategories = () =>
    api.get('/books/categories').then(r => r.data);

// Auth
export const loginUser = (credentials) =>
    api.post('/auth/login', credentials).then(r => r.data);

export const registerUser = (data) =>
    api.post('/auth/register', data).then(r => r.data);

export default api;
