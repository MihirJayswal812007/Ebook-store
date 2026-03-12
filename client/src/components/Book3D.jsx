import React, { useRef, useState, useCallback } from 'react';
import { motion, useSpring } from 'framer-motion';

/**
 * Book3D — CSS perspective-based 3D interactive book component.
 * Replaces the flat <motion.img> in BookDetail.jsx.
 *
 * Props:
 *  - coverImage: string URL for the front cover
 *  - title: string (used on spine fallback)
 *  - author: string (used on spine)
 */
const Book3D = ({ coverImage, title = 'Book', author = '' }) => {
    const containerRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);

    // Smooth spring for rotation
    const rotY = useSpring(0, { stiffness: 200, damping: 25 });
    const rotX = useSpring(0, { stiffness: 200, damping: 25 });

    const handleMouseMove = useCallback((e) => {
        const el = containerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;  // -0.5 to 0.5
        const y = (e.clientY - rect.top) / rect.height - 0.5;

        rotY.set(x * 30);   // tilt left-right, max 30deg
        rotX.set(-y * 20);  // tilt up-down, max 20deg
    }, [rotX, rotY]);

    const handleMouseLeave = useCallback(() => {
        rotY.set(-10);  // rest pose: slight left tilt for 3D look
        rotX.set(5);
        setIsHovered(false);
    }, [rotX, rotY]);

    const handleMouseEnter = useCallback(() => {
        setIsHovered(true);
    }, []);

    return (
        <div
            ref={containerRef}
            className="relative w-full h-full flex items-center justify-center"
            style={{ perspective: '1200px' }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseEnter={handleMouseEnter}
        >
            {/* Glow Orb */}
            <motion.div
                className="absolute bottom-[-15%] w-[75%] h-[25%] rounded-full pointer-events-none"
                style={{
                    background: 'radial-gradient(ellipse, rgba(139,92,246,0.5) 0%, transparent 70%)',
                    filter: 'blur(20px)'
                }}
                animate={{ opacity: isHovered ? 0.9 : 0.5, scale: isHovered ? 1.2 : 1 }}
                transition={{ duration: 0.4 }}
            />

            {/* Book wrapper */}
            <motion.div
                style={{
                    rotateY: rotY,
                    rotateX: rotX,
                    transformStyle: 'preserve-3d',
                    transformOrigin: 'center center',
                    width: '75%',
                    aspectRatio: '2/3',
                    position: 'relative',
                    zIndex: 10,
                    cursor: 'grab',
                }}
                initial={{ rotateY: -10, rotateX: 5 }}
                animate={{
                    scale: isHovered ? 1.04 : 1,
                    y: isHovered ? -8 : 0,
                }}
                transition={{ scale: { duration: 0.3 }, y: { duration: 0.3 } }}
            >
                {/* Front Cover */}
                <div
                    className="absolute inset-0 rounded-2xl overflow-hidden"
                    style={{
                        boxShadow: '8px 12px 40px rgba(0,0,0,0.6), 2px 4px 12px rgba(0,0,0,0.4)',
                        backfaceVisibility: 'hidden',
                    }}
                >
                    {coverImage ? (
                        <img
                            src={coverImage}
                            alt={title}
                            className="w-full h-full object-cover"
                            draggable={false}
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary to-accent flex items-center justify-center p-4">
                            <p className="text-white font-bold text-center text-sm leading-tight">{title}</p>
                        </div>
                    )}

                    {/* Shimmer overlay on hover */}
                    <motion.div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            background: 'linear-gradient(135deg, transparent 30%, rgba(255,255,255,0.12) 50%, transparent 70%)',
                            backgroundSize: '200% 200%',
                        }}
                        animate={{ backgroundPosition: isHovered ? '200% 200%' : '-100% -100%' }}
                        transition={{ duration: 0.6 }}
                    />
                </div>

                {/* Spine (left edge) */}
                <div
                    className="absolute top-0 left-0 h-full rounded-l-sm overflow-hidden"
                    style={{
                        width: '28px',
                        transform: 'rotateY(-90deg) translateX(-14px)',
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                        background: 'linear-gradient(to bottom, #1e1b4b, #3b0764)',
                        boxShadow: 'inset -3px 0 8px rgba(0,0,0,0.4)',
                    }}
                >
                    <div className="h-full flex items-center justify-center">
                        <p
                            className="text-white text-[9px] font-bold opacity-70 tracking-widest"
                            style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', transform: 'rotate(180deg)' }}
                        >
                            {title.substring(0, 20)}
                        </p>
                    </div>
                </div>

                {/* Page stack (right edge) */}
                <div
                    className="absolute top-0 right-0 h-full"
                    style={{
                        width: '14px',
                        transform: 'rotateY(90deg) translateX(7px)',
                        transformOrigin: 'right center',
                        background: 'linear-gradient(to right, #e8e8e8 0%, #f5f5f5 50%, #e0e0e0 100%)',
                        borderRadius: '0 2px 2px 0',
                    }}
                />
            </motion.div>
        </div>
    );
};

export default Book3D;
