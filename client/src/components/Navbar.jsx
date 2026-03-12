import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, User, ShoppingCart, LogOut, LayoutDashboard } from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { cartItems } = useCart();

    const { scrollY } = useScroll();
    // Shrink padding on scroll
    const py = useTransform(scrollY, [0, 80], ['1rem', '0.5rem']);
    const bgOpacity = useTransform(scrollY, [0, 80], [0.2, 0.75]);

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Browse', path: '/browse' },
    ];

    const handleLogout = () => { logout(); navigate('/'); };

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            style={{ paddingTop: py, paddingBottom: py }}
            className="fixed top-0 w-full z-50 px-6 transition-all duration-300 backdrop-blur-md border-b border-white/5"
        >
            {/* Dynamic background */}
            <motion.div
                className="absolute inset-0 bg-black pointer-events-none"
                style={{ opacity: bgOpacity }}
            />

            <div className="max-w-7xl mx-auto flex justify-between items-center relative z-10">
                <Link to="/" className="flex items-center gap-2 text-white font-bold text-xl tracking-tight">
                    <BookOpen className="text-primary w-6 h-6" />
                    <span>LuminaBooks</span>
                </Link>

                <div className="hidden md:flex items-center gap-6 bg-white/5 px-6 py-2 rounded-full border border-white/10">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`text-sm font-medium transition-colors hover:text-white ${location.pathname === link.path ? 'text-white' : 'text-gray-400'}`}
                        >
                            {link.name}
                        </Link>
                    ))}
                    {user && (
                        <Link
                            to="/dashboard"
                            className={`text-sm font-medium transition-colors hover:text-white ${location.pathname === '/dashboard' ? 'text-white' : 'text-gray-400'}`}
                        >
                            Dashboard
                        </Link>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <Link to="/cart" className="relative p-2 text-gray-400 hover:text-white transition-colors">
                        <ShoppingCart className="w-5 h-5" />
                        {cartItems.length > 0 && (
                            <motion.span
                                initial={{ scale: 0 }} animate={{ scale: 1 }}
                                className="absolute top-0 right-0 w-4 h-4 bg-primary rounded-full text-white text-[10px] flex items-center justify-center font-bold"
                            >
                                {cartItems.length}
                            </motion.span>
                        )}
                    </Link>

                    {user ? (
                        <div className="flex items-center gap-2">
                            <Link to="/dashboard" className="glass-button bg-white/5 border border-white/10 hover:bg-white/10 flex items-center gap-2">
                                <LayoutDashboard className="w-4 h-4" />
                                <span className="text-sm font-medium hidden md:inline">{user.name.split(' ')[0]}</span>
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                                title="Logout"
                            >
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="glass-button bg-white/5 border border-white/10 hover:bg-white/10 flex items-center gap-2">
                            <User className="w-4 h-4" />
                            <span className="text-sm font-medium">Login</span>
                        </Link>
                    )}
                </div>
            </div>
        </motion.nav>
    );
};

export default Navbar;
