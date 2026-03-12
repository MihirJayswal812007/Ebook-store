import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, BookOpen, Download, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import CircularBookOrbit from '../components/CircularBookOrbit';
import { dummyBooks } from '../data/dummyData';
import { useBooks } from '../hooks/useBooks';

// Animated counter component
const AnimatedCounter = ({ target, suffix = '', delay = 0 }) => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const count = useTransform(scrollYProgress, [0, 0.5], [0, target]);
    const [displayVal, setDisplayVal] = React.useState(0);
    React.useEffect(() => count.on('change', v => setDisplayVal(Math.floor(v))), [count]);

    return (
        <span ref={ref} className="text-3xl font-bold text-white">
            {displayVal.toLocaleString()}{suffix}
        </span>
    );
};

const FeatureCard = ({ icon: Icon, title, description, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay }}
        viewport={{ once: true }}
        className="glass-panel p-6 flex flex-col items-start gap-4 hover:border-primary/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(59,130,246,0.1)]"
    >
        <div className="p-3 bg-white/5 rounded-xl text-primary border border-white/10">
            <Icon className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold text-white">{title}</h3>
        <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
    </motion.div>
);

const Landing = () => {
    const { books } = useBooks({ page: 1 });
    const orbitBooks = books.length > 0 ? books : dummyBooks;

    return (
        <div className="flex flex-col gap-24 pb-24">
            {/* Hero Section */}
            <section className="relative min-h-[85vh] flex flex-col lg:flex-row items-center justify-between gap-12 mt-12">
                {/* Text Content */}
                <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="flex-1 flex flex-col gap-8 max-w-2xl z-10"
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-white/10 w-fit text-sm font-medium text-primary"
                    >
                        <Zap className="w-4 h-4 fill-primary" />
                        <span>Next Generation Reading Experience</span>
                    </motion.div>

                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1]">
                        Immerse Yourself<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-pink-500">
                            in Infinite Worlds
                        </span>
                    </h1>

                    <p className="text-lg md:text-xl text-gray-400 max-w-xl leading-relaxed">
                        Discover a curated collection of premium e-books wrapped in an elegant reading interface. Unshackle your imagination with LuminaBooks.
                    </p>

                    <div className="flex flex-wrap items-center gap-4">
                        <Link to="/browse" className="glass-button-primary flex items-center gap-2 px-8 py-4 text-lg">
                            Start Reading <ArrowRight className="w-5 h-5" />
                        </Link>
                        <Link to="/login" className="glass-button bg-white/5 border border-white/10 hover:bg-white/10 px-8 py-4 text-lg">
                            Sign In
                        </Link>
                    </div>

                    {/* Animated Stats */}
                    <div className="flex items-center gap-8 pt-8 border-t border-white/10 mt-4">
                        <div>
                            <p className="mb-1"><AnimatedCounter target={10000} suffix="+" /></p>
                            <p className="text-sm text-gray-400">Premium Titles</p>
                        </div>
                        <div className="w-px h-12 bg-white/10" />
                        <div>
                            <p className="mb-1"><AnimatedCounter target={50000} suffix="+" delay={0.1} /></p>
                            <p className="text-sm text-gray-400">Happy Readers</p>
                        </div>
                        <div className="w-px h-12 bg-white/10" />
                        <div>
                            <p className="mb-1"><AnimatedCounter target={98} suffix="%" delay={0.2} /></p>
                            <p className="text-sm text-gray-400">Satisfaction</p>
                        </div>
                    </div>
                </motion.div>

                {/* Circular Orbit Hero */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="flex-1 w-full relative z-10"
                >
                    <CircularBookOrbit books={orbitBooks} />
                </motion.div>
            </section>

            {/* Features Grid */}
            <section className="relative z-10 py-12">
                <div className="text-center mb-16">
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-3xl md:text-5xl font-bold mb-4"
                    >
                        Why LuminaBooks?
                    </motion.h2>
                    <p className="text-gray-400 max-w-2xl mx-auto">
                        Experience a platform built for pure reading pleasure, engineered with state-of-the-art web technologies.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FeatureCard
                        icon={BookOpen}
                        title="Curated Selection"
                        description="Hand-picked titles across all genres, thoroughly vetted for quality formatting and content."
                        delay={0.1}
                    />
                    <FeatureCard
                        icon={Zap}
                        title="Instant Access"
                        description="Purchase and read instantly. No DRM nightmares, just seamless access across all your devices."
                        delay={0.2}
                    />
                    <FeatureCard
                        icon={Download}
                        title="Built-in Reader"
                        description="An immersive in-app reading experience with customizable fonts, themes, and chapter navigation."
                        delay={0.3}
                    />
                </div>
            </section>
        </div>
    );
};

export default Landing;
