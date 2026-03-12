import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);

    useEffect(() => {
        const stored = localStorage.getItem('ebook_cart');
        if (stored) setCartItems(JSON.parse(stored));
    }, []);

    const saveCart = (items) => {
        setCartItems(items);
        localStorage.setItem('ebook_cart', JSON.stringify(items));
    };

    const addToCart = (book) => {
        setCartItems(prev => {
            if (prev.find(item => item._id === book._id)) return prev; // prevent duplicates
            const next = [...prev, book];
            localStorage.setItem('ebook_cart', JSON.stringify(next));
            return next;
        });
    };

    const removeFromCart = (bookId) => {
        setCartItems(prev => {
            const next = prev.filter(item => item._id !== bookId);
            localStorage.setItem('ebook_cart', JSON.stringify(next));
            return next;
        });
    };

    const isInCart = (bookId) => cartItems.some(item => item._id === bookId);

    const total = cartItems.reduce((acc, item) => acc + item.price, 0).toFixed(2);

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, isInCart, total }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within CartProvider');
    return context;
};
