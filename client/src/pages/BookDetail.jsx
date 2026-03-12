import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, ArrowLeft, BookOpen, Check, BookMarked } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useBook } from '../hooks/useBooks';
import { useBooks } from '../hooks/useBooks';
import Book3D from '../components/Book3D';

const BookDetail = () => {
    const { id } = useParams();
    const { addToCart, isInCart } = useCart();
    const [wishlisted, setWishlisted] = useState(false);
    const { book, loading } = useBook(id);
    const { books: suggestedBooks } = useBooks({ category: book?.category });

    if (loading) return (
        <div className="min-h-[80vh] flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-gray-400">Loading book...</p>
            </div>
        </div>
    );

    if (!book) return (
        <div className="text-center mt-20 flex flex-col items-center gap-4">
            <BookOpen className="w-16 h-16 text-gray-600" />
            <h2 className="text-2xl text-gray-400">Book not found</h2>
            <Link to="/browse" className="text-primary hover:underline">Back to Browse</Link>
        </div>
    );

    const inCart = isInCart(book._id || book.id);
    const cover = book.thumbnailUrl || book.coverImage || book.cover;
    const authorDisplay = book.authors?.join(', ') || book.author || 'Unknown';
    const rating = book.averageRating || book.rating || 4.0;
    const suggested = suggestedBooks.filter(b => (b._id || b.id) !== (book._id || book.id)).slice(0, 3);

    const handleAddToCart = () => addToCart({ ...book, _id: book._id || book.id });

    return (
        <div className="min-h-[80vh] flex flex-col gap-8">
            <Link to="/browse" className="inline-flex items-center gap-2 text-gray-400 hover:text-primary transition-colors w-fit mt-4">
                <ArrowLeft className="w-4 h-4" /> Back to Browse
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mt-2">

                {/* Left Col — Book3D */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="lg:col-span-5 w-full h-[420px] lg:h-[520px]"
                >
                    <Book3D coverImage={cover} title={book.title} author={authorDisplay} />
                </motion.div>

                {/* Right Col */}
                <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="lg:col-span-7 flex flex-col gap-6"
                >
                    <div>
                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                            <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-accent">
                                {book.category}
                            </span>
                            {book.publishedDate && (
                                <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-gray-400">
                                    {book.publishedDate.slice(0, 4)}
                                </span>
                            )}
                            <div className="flex items-center gap-1 text-yellow-400">
                                <Star className="w-4 h-4 fill-yellow-400" />
                                <span className="text-sm font-bold text-white">{Number(rating).toFixed(1)}</span>
                                <span className="text-sm text-gray-500">(128 reviews)</span>
                            </div>
                        </div>

                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-2 text-white leading-tight">
                            {book.title}
                        </h1>
                        <p className="text-xl text-gray-400 font-medium">By {authorDisplay}</p>
                        {book.pageCount > 0 && (
                            <p className="text-sm text-gray-500 mt-1">📄 {book.pageCount} pages</p>
                        )}
                    </div>

                    <div className="glass-panel p-6 bg-white/[0.02]">
                        <h3 className="text-lg font-bold mb-3 text-white/90">Synopsis</h3>
                        <p className="text-gray-400 leading-relaxed">
                            {book.description || 'No description available.'}
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
                        <button
                            onClick={handleAddToCart}
                            disabled={inCart}
                            className={`flex-1 w-full py-4 text-lg rounded-full font-semibold flex items-center justify-center gap-2 transition-all ${inCart
                                    ? 'bg-green-500/20 border border-green-500/50 text-green-400 cursor-default'
                                    : 'glass-button-primary hover:scale-105'
                                }`}
                        >
                            {inCart ? <><Check className="w-5 h-5" /> Added to Cart</> : <>Buy Now — ${Number(book.price || 9.99).toFixed(2)}</>}
                        </button>
                        <div className="flex gap-3 w-full sm:w-auto">
                            {inCart && (
                                <Link
                                    to={`/read/${book._id || book.id}`}
                                    className="flex-1 sm:flex-none px-5 py-4 glass-panel border border-primary/40 text-primary hover:bg-primary/10 transition-colors flex items-center justify-center gap-2 rounded-full font-medium"
                                >
                                    <BookMarked className="w-5 h-5" /> Read
                                </Link>
                            )}
                            <button
                                onClick={() => addToCart({ ...book, _id: book._id || book.id })}
                                disabled={inCart}
                                title="Add to Cart"
                                className="p-4 glass-panel border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center text-white disabled:opacity-40 rounded-xl"
                            >
                                <ShoppingCart className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setWishlisted(w => !w)}
                                title="Wishlist"
                                className={`p-4 glass-panel border transition-colors flex items-center justify-center rounded-xl ${wishlisted ? 'text-pink-500 border-pink-500/50 bg-pink-500/10' : 'border-white/10 hover:bg-pink-500/20 hover:text-pink-500 text-gray-400'
                                    }`}
                            >
                                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-pink-500' : ''}`} />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-6 text-sm text-gray-500 border-t border-white/5 pt-4">
                        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> Instant Delivery</span>
                        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500 inline-block" /> DRM-Free EPUB/PDF</span>
                        {book.previewLink && (
                            <a href={book.previewLink} target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1">
                                Preview on Google Books ↗
                            </a>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Suggested Books */}
            {suggested.length > 0 && (
                <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-4 pb-12">
                    <h2 className="text-2xl font-bold mb-6">More in {book.category}</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                        {suggested.map(b => {
                            const bCover = b.thumbnailUrl || b.coverImage || b.cover;
                            return (
                                <Link key={b._id || b.id} to={`/book/${b._id || b.id}`} className="group glass-panel p-4 flex gap-4 items-center hover:border-primary/40 transition-colors">
                                    <div className="w-14 h-20 shrink-0 rounded-lg overflow-hidden">
                                        {bCover ? <img src={bCover} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={b.title} /> : <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30 rounded-lg" />}
                                    </div>
                                    <div className="overflow-hidden">
                                        <h4 className="font-semibold text-white text-sm truncate">{b.title}</h4>
                                        <p className="text-xs text-gray-400 truncate">{b.authors?.[0] || b.author}</p>
                                        <p className="text-primary font-bold text-sm mt-1">${Number(b.price || 9.99).toFixed(2)}</p>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </motion.section>
            )}
        </div>
    );
};

export default BookDetail;
