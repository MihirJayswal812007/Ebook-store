import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { dummyBooks } from '../data/dummyData';

/**
 * CircularBookOrbit — scroll-driven rotating orbit of book covers.
 * Receives books[] prop; uses first 7 items.
 */
const CircularBookOrbit = ({ books = [] }) => {
    const displayBooks = (books.length >= 3 ? books : dummyBooks).slice(0, 7);
    const [activeIndex, setActiveIndex] = useState(0);
    const containerRef = useRef(null);

    const { scrollY } = useScroll();
    // Map scrollY: 0-600 → rotation: 0-180deg
    const orbitRotation = useTransform(scrollY, [0, 600], [0, 180]);

    const counterRotation = useTransform(orbitRotation, v => -v);

    // Background gradient based on active book
    const gradients = [
        'radial-gradient(ellipse at 60% 50%, rgba(59,130,246,0.25) 0%, transparent 70%)',
        'radial-gradient(ellipse at 60% 50%, rgba(139,92,246,0.25) 0%, transparent 70%)',
        'radial-gradient(ellipse at 60% 50%, rgba(236,72,153,0.20) 0%, transparent 70%)',
        'radial-gradient(ellipse at 60% 50%, rgba(16,185,129,0.20) 0%, transparent 70%)',
        'radial-gradient(ellipse at 60% 50%, rgba(245,158,11,0.20) 0%, transparent 70%)',
        'radial-gradient(ellipse at 60% 50%, rgba(99,102,241,0.22) 0%, transparent 70%)',
        'radial-gradient(ellipse at 60% 50%, rgba(239,68,68,0.18) 0%, transparent 70%)',
    ];

    const activeBook = displayBooks[activeIndex];
    const radius = 180; // orbit radius in px

    return (
        <div ref={containerRef} className="relative w-full h-[500px] flex items-center justify-center select-none">

            {/* Dynamic background glow */}
            <motion.div
                className="absolute inset-0 pointer-events-none"
                animate={{ background: gradients[activeIndex % gradients.length] }}
                transition={{ duration: 0.8 }}
            />

            {/* Orbit ring */}
            <motion.div
                className="absolute"
                style={{
                    width: radius * 2,
                    height: radius * 2,
                    rotate: orbitRotation,
                }}
            >
                {displayBooks.map((book, i) => {
                    const angle = (360 / displayBooks.length) * i;
                    const isActive = i === activeIndex;
                    const cover = book.thumbnailUrl || book.coverImage || book.cover;

                    return (
                        <motion.div
                            key={book._id || i}
                            className="absolute"
                            style={{
                                width: '100%',
                                height: '100%',
                                top: 0,
                                left: 0,
                                transform: `rotate(${angle}deg) translate(${radius}px) rotate(-${angle}deg)`,
                                transformOrigin: '50% 50%',
                            }}
                        >
                            {/* Counter-rotate so book faces viewer regardless of orbit rotation */}
                            <motion.div
                                style={{ rotate: counterRotation }}
                                className="absolute -translate-x-1/2 -translate-y-1/2"
                            >
                                <motion.button
                                    onClick={() => setActiveIndex(i)}
                                    animate={{
                                        scale: isActive ? 1.35 : 1,
                                        zIndex: isActive ? 20 : 5,
                                    }}
                                    whileHover={{ scale: isActive ? 1.4 : 1.15, y: -6 }}
                                    transition={{ duration: 0.35 }}
                                    className="relative focus:outline-none"
                                >
                                    <div
                                        className="rounded-xl overflow-hidden shadow-2xl border border-white/10"
                                        style={{
                                            width: isActive ? 90 : 64,
                                            height: isActive ? 135 : 96,
                                            transition: 'width 0.35s, height 0.35s',
                                        }}
                                    >
                                        {cover ? (
                                            <img src={cover} alt={book.title} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-primary to-accent flex items-center justify-center p-1">
                                                <p className="text-white text-[8px] font-bold text-center leading-tight">{book.title}</p>
                                            </div>
                                        )}
                                    </div>
                                    {/* Glow ring on active */}
                                    {isActive && (
                                        <motion.div
                                            className="absolute inset-[-4px] rounded-xl border-2 border-primary/60 shadow-[0_0_20px_rgba(99,102,241,0.4)]"
                                        />
                                    )}
                                </motion.button>
                            </motion.div>
                        </motion.div>
                    );
                })}
            </motion.div>

            {/* Center: Active Book Preview */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 0 }}>
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeIndex}
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -10 }}
                        transition={{ duration: 0.35 }}
                        className="flex flex-col items-center gap-2 text-center max-w-[140px]"
                    >
                        <p className="text-xs font-semibold text-primary/80 tracking-widest uppercase">
                            {activeBook?.category || ''}
                        </p>
                        <p className="text-sm font-bold text-white leading-tight">
                            {activeBook?.title?.split(':')[0] || ''}
                        </p>
                        <p className="text-[10px] text-gray-400">
                            {(activeBook?.authors?.[0] || activeBook?.author || '')}
                        </p>
                        <div className="flex items-center gap-1 mt-1">
                            {'★★★★★'.split('').map((s, i) => (
                                <span key={i} className={`text-xs ${i < Math.floor(activeBook?.averageRating || activeBook?.rating || 4) ? 'text-yellow-400' : 'text-gray-600'}`}>★</span>
                            ))}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Orbit ring visual */}
            <div
                className="absolute rounded-full border border-white/5 pointer-events-none"
                style={{ width: radius * 2, height: radius * 2 }}
            />
        </div>
    );
};

export default CircularBookOrbit;
