import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingCart, Star, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useBooks, useCategories } from '../hooks/useBooks';
import { useCart } from '../context/CartContext';

// Skeleton loader card
const BookCardSkeleton = () => (
    <div className="glass-panel p-4 flex flex-col gap-4 animate-pulse">
        <div className="aspect-[2/3] w-full rounded-xl bg-white/5" />
        <div className="h-4 bg-white/5 rounded-full w-3/4" />
        <div className="h-3 bg-white/5 rounded-full w-1/2" />
        <div className="flex justify-between mt-auto">
            <div className="h-6 bg-white/5 rounded-full w-16" />
            <div className="h-8 w-8 bg-white/5 rounded-full" />
        </div>
    </div>
);

const BookCard = ({ book }) => {
    const { addToCart, isInCart } = useCart();
    const inCart = isInCart(book._id);
    const cover = book.thumbnailUrl || book.coverImage || book.cover;
    const authorDisplay = book.authors?.[0] || book.author || 'Unknown';
    const rating = book.averageRating || book.rating || 4.0;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="glass-panel p-4 flex flex-col gap-3 group hover:border-primary/50 transition-colors relative"
        >
            <Link to={`/book/${book._id}`} className="block relative aspect-[2/3] w-full rounded-xl overflow-hidden cursor-pointer">
                {cover ? (
                    <img src={cover} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 rounded-xl border border-white/10" />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30 rounded-xl flex items-center justify-center p-3">
                        <BookOpen className="text-white/30 w-12 h-12" />
                    </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm rounded-xl">
                    <span className="text-white text-sm font-medium border border-white/20 px-4 py-2 rounded-full bg-white/10">View Details</span>
                </div>
            </Link>

            <div className="flex flex-col gap-1 z-10">
                <h3 className="text-base font-bold text-white truncate leading-tight" title={book.title}>{book.title}</h3>
                <p className="text-xs text-gray-400 truncate">{authorDisplay}</p>
                <div className="flex items-center gap-1 mt-1 text-yellow-400">
                    <Star className="w-3 h-3 fill-yellow-400" />
                    <span className="text-xs font-medium">{Number(rating).toFixed(1)}</span>
                    {book.pageCount > 0 && <span className="text-gray-600 text-xs ml-1">· {book.pageCount}p</span>}
                </div>
            </div>

            <div className="flex items-center justify-between mt-auto z-10">
                <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                    ${Number(book.price || 9.99).toFixed(2)}
                </span>
                <button
                    onClick={() => addToCart({ ...book, _id: book._id || book.id })}
                    title={inCart ? 'Already in cart' : 'Add to cart'}
                    className={`p-2 rounded-full flex items-center justify-center transition-all border ${inCart ? 'bg-primary/20 border-primary text-primary cursor-default' : 'bg-white/5 border-white/10 hover:bg-primary/20 hover:border-primary hover:text-white text-gray-400'}`}
                >
                    <ShoppingCart className="w-4 h-4" />
                </button>
            </div>
        </motion.div>
    );
};

const Browse = () => {
    const [activeCategory, setActiveCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    const categories = useCategories();
    const { books, loading, usingFallback } = useBooks({ category: activeCategory, search: debouncedSearch });

    // Debounce search input
    const debounceRef = React.useRef(null);
    const handleSearch = useCallback((e) => {
        const val = e.target.value;
        setSearchQuery(val);
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => setDebouncedSearch(val), 400);
    }, []);

    return (
        <div className="flex flex-col gap-8 min-h-[80vh]">
            {/* Header & Search */}
            <div className="flex flex-col items-center gap-6 mt-8">
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-bold text-center"
                >
                    Discover Your Next Read
                </motion.h1>

                <div className="w-full max-w-2xl relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search by title, author..."
                        value={searchQuery}
                        onChange={handleSearch}
                        className="w-full bg-glass border border-glassBorder rounded-full py-4 pl-12 pr-4 text-white placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary backdrop-blur-md transition-all shadow-lg"
                    />
                </div>
            </div>

            {/* Categories */}
            <div className="flex items-center justify-start md:justify-center gap-3 overflow-x-auto pb-4 no-scrollbar flex-wrap">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 border backdrop-blur-md ${activeCategory === cat
                            ? 'bg-gradient-to-r from-primary to-accent text-white border-transparent shadow-lg'
                            : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {usingFallback && (
                <p className="text-center text-xs text-gray-600 -mt-4">
                    Showing sample catalog — connect MongoDB to load real books
                </p>
            )}

            {/* Grid */}
            {loading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 pb-12">
                    {Array.from({ length: 10 }).map((_, i) => <BookCardSkeleton key={i} />)}
                </div>
            ) : books.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5 pb-12">
                    <AnimatePresence mode="popLayout">
                        {books.map((book) => (
                            <BookCard key={book._id || book.id} book={book} />
                        ))}
                    </AnimatePresence>
                </div>
            ) : (
                <div className="py-20 text-center flex flex-col items-center">
                    <BookOpen className="w-16 h-16 text-gray-600 mb-4" />
                    <h3 className="text-2xl font-semibold text-gray-400">No books found</h3>
                    <p className="text-gray-500 mt-2">Try adjusting your search or category filter.</p>
                </div>
            )}
        </div>
    );
};

export default Browse;
