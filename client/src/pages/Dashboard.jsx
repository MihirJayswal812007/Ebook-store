import React from 'react';
import { motion } from 'framer-motion';
import { dummyBooks } from '../data/dummyData';
import { Settings, BookOpen, Clock, Award, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useBooks } from '../hooks/useBooks';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const { cartItems } = useCart();
    const navigate = useNavigate();
    const { books, loading } = useBooks({ page: 1 });

    // Use logged-in user if available, fallback to mock
    const displayUser = user || { name: "Alex Rivers", email: "alex@example.com" };

    const safeBooks = books?.length >= 4 ? books : dummyBooks;
    const readingBook = safeBooks[0];
    const purchasedBooks = safeBooks.slice(1, 5);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="min-h-[80vh] flex flex-col gap-12 mt-8">

            {/* Profile Header */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel p-8 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px]" />

                <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
                    {/* Avatar */}
                    <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-primary to-accent p-[2px]">
                        <div className="w-full h-full rounded-full bg-background flex items-center justify-center text-4xl font-bold shadow-inner">
                            {displayUser.name.charAt(0).toUpperCase()}
                        </div>
                    </div>

                    <div className="flex-1 text-center md:text-left">
                        <h1 className="text-4xl font-bold mb-2">{displayUser.name}</h1>
                        <p className="text-gray-400 mb-6">{displayUser.email}</p>

                        <div className="flex flex-wrap justify-center md:justify-start gap-6">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-white/5 rounded-lg text-primary"><BookOpen className="w-5 h-5" /></div>
                                <div>
                                    <p className="text-xl font-bold">{purchasedBooks.length}</p>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Books Owned</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-white/5 rounded-lg text-accent"><Clock className="w-5 h-5" /></div>
                                <div>
                                    <p className="text-xl font-bold">1</p>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Reading</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-white/5 rounded-lg text-yellow-500"><Award className="w-5 h-5" /></div>
                                <div>
                                    <p className="text-xl font-bold">{cartItems.length}</p>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">In Cart</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button className="glass-button bg-white/5 border border-white/10 hover:bg-white/10 flex items-center gap-2">
                            <Settings className="w-4 h-4" /> Settings
                        </button>
                        <button onClick={handleLogout} className="glass-button bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 flex items-center gap-2">
                            <LogOut className="w-4 h-4" /> Logout
                        </button>
                    </div>
                </div>
            </motion.section>

            {/* Currently Reading */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <Clock className="text-primary w-6 h-6" /> Currently Reading
                </h2>

                <div className="glass-panel p-6 flex flex-col md:flex-row gap-6 items-center">
                    <Link to={`/book/${readingBook?._id}`} className="w-24 h-36 rounded-lg overflow-hidden shrink-0 hover:scale-105 transition-transform">
                        <img src={readingBook?.thumbnailUrl || readingBook?.coverImage || readingBook?.cover} className="w-full h-full object-cover" alt="cover" />
                    </Link>

                    <div className="flex-1 w-full">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h3 className="text-xl font-bold">{readingBook?.title}</h3>
                                <p className="text-gray-400">{readingBook?.authors?.[0] || readingBook?.author}</p>
                            </div>
                            <span className="text-primary font-bold">45%</span>
                        </div>

                        <div className="w-full h-2 bg-white/10 rounded-full mt-4 overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: '45%' }} />
                        </div>
                        <p className="text-sm text-gray-500 mt-2">Chapter 12: The Hidden Truth</p>
                    </div>

                    <Link to={`/read/${readingBook._id}`} className="w-full md:w-auto glass-button-primary px-8 py-3">
                        Continue Reading
                    </Link>
                </div>
            </motion.section>

            {/* My Library */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <BookOpen className="text-accent w-6 h-6" /> My Library
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {purchasedBooks.map((book, i) => (
                        <Link key={book._id || i} to={`/book/${book._id}`} className="group">
                            <div className="relative aspect-[2/3] w-full rounded-xl overflow-hidden mb-3">
                                <img src={book?.thumbnailUrl || book?.coverImage || book?.cover} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={book.title} />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                    <span className="text-white font-medium border border-white/20 px-4 py-2 rounded-full bg-white/10">Read</span>
                                </div>
                            </div>
                            <h4 className="font-medium text-white/90 truncate">{book.title}</h4>
                            <p className="text-xs text-gray-500 truncate">{book?.authors?.[0] || book?.author}</p>
                        </Link>
                    ))}
                </div>
            </motion.section>

            {/* Browse Suggestions CTA */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-panel p-8 text-center relative overflow-hidden pb-12"
            >
                <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10" />
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-2">Discover More Books</h3>
                    <p className="text-gray-400 mb-6">Expand your library with new titles from our premium collection.</p>
                    <Link to="/browse" className="glass-button-primary py-3 px-8 inline-block">
                        Browse Catalog
                    </Link>
                </div>
            </motion.section>

        </div>
    );
};

export default Dashboard;
