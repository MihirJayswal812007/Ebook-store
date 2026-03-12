import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Trash2, ArrowRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Cart = () => {
    const { cartItems, removeFromCart, total } = useCart();

    if (cartItems.length === 0) {
        return (
            <div className="min-h-[80vh] flex flex-col items-center justify-center gap-6 mt-8 text-center">
                <BookOpen className="w-20 h-20 text-gray-600" />
                <h2 className="text-3xl font-bold text-gray-400">Your cart is empty</h2>
                <p className="text-gray-500">Add some books from Browse to get started.</p>
                <Link to="/browse" className="glass-button-primary py-3 px-8 mt-4">
                    Browse Books
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-[80vh] flex flex-col gap-8 mt-8">
            <h1 className="text-4xl md:text-5xl font-bold flex items-center gap-4">
                <ShoppingCart className="w-10 h-10 text-primary" /> Your Cart
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Cart Items List */}
                <div className="lg:col-span-2 flex flex-col gap-4">
                    <AnimatePresence>
                        {cartItems.map((item, i) => (
                            <motion.div
                                key={item._id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0 }}
                                transition={{ duration: 0.3, delay: i * 0.05 }}
                                className="glass-panel p-4 flex items-center gap-6"
                            >
                                <Link to={`/book/${item._id}`} className="w-20 h-28 shrink-0 rounded-md overflow-hidden hover:scale-105 transition-transform">
                                    <img src={item.coverImage} className="w-full h-full object-cover" alt="cover" />
                                </Link>

                                <div className="flex-1">
                                    <h3 className="text-xl font-bold text-white">{item.title}</h3>
                                    <p className="text-gray-400">{item.author}</p>
                                    <div className="text-primary font-bold mt-2 text-lg">${item.price}</div>
                                </div>

                                <button
                                    onClick={() => removeFromCart(item._id)}
                                    className="p-3 bg-red-500/10 text-red-500 rounded-full hover:bg-red-500/20 hover:scale-110 transition-all flex-shrink-0"
                                    title="Remove from cart"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* Order Summary */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-panel p-6 h-fit bg-gradient-to-b from-white/5 to-transparent border border-white/10"
                >
                    <h2 className="text-2xl font-bold mb-6">Order Summary</h2>

                    <div className="flex justify-between items-center mb-4 text-gray-400">
                        <span>Subtotal ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})</span>
                        <span className="text-white">${total}</span>
                    </div>
                    <div className="flex justify-between items-center mb-6 text-gray-400">
                        <span>Tax (Estimated)</span>
                        <span className="text-white">$0.00</span>
                    </div>

                    <div className="h-px w-full bg-white/10 mb-6" />

                    <div className="flex justify-between items-center mb-8">
                        <span className="text-xl font-bold text-white">Total</span>
                        <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">${total}</span>
                    </div>

                    <button className="w-full glass-button-primary py-4 text-lg flex items-center justify-center gap-2">
                        Secure Checkout <ArrowRight className="w-5 h-5" />
                    </button>

                    <div className="mt-4 flex flex-col gap-2 text-center text-xs text-gray-500">
                        <p>🔒 Secure encryption via Stripe</p>
                        <p>⚡ Instant digital delivery</p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Cart;
