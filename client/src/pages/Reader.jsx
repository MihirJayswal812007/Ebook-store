import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Settings, Menu, BookOpen, Check } from 'lucide-react';
import { useBook } from '../hooks/useBooks';

// Generate realistic mock chapter content from a book's description
const generateChapters = (book) => {
    const desc = book?.description || 'A captivating story that will take you on an unforgettable journey through worlds beyond imagination.';
    const title = book?.title || 'This Book';
    const author = book?.authors?.[0] || book?.author || 'the author';

    const paragraphSeed = [
        `The story of ${title} begins in a world not unlike our own, yet different in ways both subtle and profound. ${desc}`,
        `What ${author} achieves here is remarkable — a seamless weaving of ideas, emotions, and imagery that transcends the boundaries of the genre. Every sentence carries weight, every word is deliberate.`,
        `The protagonist stands at the threshold of a new world, uncertain and yet compelled forward by forces beyond their understanding. The ground beneath them feels both familiar and alien, charged with possibility and dread in equal measure.`,
        `Time seemed to slow. The noise of the world fell away until all that remained was the quiet persistence of thought — the realization that nothing would ever be quite the same again.`,
        `"You can't go back," the stranger said, their voice carrying the weight of someone who had tried and failed. "The only direction that exists now is forward." The words hung in the air long after the figure had gone.`,
        `The archive stretched endlessly in every direction, row upon row of knowledge accumulated over centuries, each volume a world waiting to be inhabited. Somewhere in this labyrinth lay the answer they had been seeking all along.`,
        `Dawn came slowly, painting the sky in shades of amber and rose. In the light of a new day, the decisions of the night before seemed both more and less significant — magnified by clarity, diminished by the relentless forward march of time.`,
    ];

    const chapterIntros = [
        ['The Beginning', 'Everything starts with a single decision, a single moment that splits time into before and after.'],
        ['Into the Unknown', 'The second chapter unfolds with breathtaking momentum, revealing layers that the opening only hinted at.'],
        ['A New Discovery', 'Truths emerge slowly in this narrative — each revelation carefully earned, never cheaply given.'],
        ['The Turning Point', 'The middle section marks a dramatic shift in tone. What was uncertain becomes inevitable; what seemed safe becomes precarious.'],
        ['Resolution & Beyond', 'As we approach the conclusion, everything converges with a precision that feels both surprising and inevitable.'],
    ];

    return chapterIntros.map(([chTitle, intro], ci) => ({
        title: chTitle,
        content: [
            `# ${chTitle}\n\n${intro}\n\n`,
            ...Array.from({ length: 6 }, (_, pi) => paragraphSeed[(ci * 2 + pi) % paragraphSeed.length] + '\n\n'),
            `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\n\n`,
            `Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.\n\n`,
            `Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Vestibulum tortor quam, feugiat vitae, ultricies eget, tempor sit amet, ante. Donec eu libero sit amet quam egestas semper.\n\n`,
        ].join(''),
    }));
};

const FONT_SIZES = { S: '16px', M: '18px', L: '21px', XL: '24px' };
const FONTS = { Serif: '"Georgia", serif', Sans: '"Inter", sans-serif' };
const THEMES = {
    Dark: { bg: '#0a0a0f', text: '#e2e8f0', surface: 'rgba(255,255,255,0.03)', border: 'rgba(255,255,255,0.07)' },
    Sepia: { bg: '#2d1f0f', text: '#e8d9c0', surface: 'rgba(255,220,160,0.05)', border: 'rgba(255,220,160,0.1)' },
    Light: { bg: '#f0f0f5', text: '#1a1a2e', surface: 'rgba(0,0,0,0.03)', border: 'rgba(0,0,0,0.08)' },
};

const Reader = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { book, loading } = useBook(id);
    const chapters = React.useMemo(() => book ? generateChapters(book) : [], [book]);

    const [chapterIndex, setChapterIndex] = useState(() => {
        const saved = localStorage.getItem(`reader_${id}`);
        return saved ? JSON.parse(saved).chapterIndex || 0 : 0;
    });
    const [showSidebar, setShowSidebar] = useState(true);
    const [showSettings, setShowSettings] = useState(false);
    const [fontSize, setFontSize] = useState('M');
    const [fontFamily, setFontFamily] = useState('Serif');
    const [theme, setTheme] = useState('Dark');
    const [readPercent, setReadPercent] = useState(0);

    const scrollRef = useRef(null);
    const currentTheme = THEMES[theme];

    // Save progress to localStorage
    useEffect(() => {
        localStorage.setItem(`reader_${id}`, JSON.stringify({ chapterIndex }));
    }, [id, chapterIndex]);

    // Track scroll progress
    const handleScroll = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        const pct = Math.round((el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100);
        setReadPercent(Math.min(100, pct || 0));
    }, []);

    const goToChapter = useCallback((idx) => {
        setChapterIndex(idx);
        scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: 0 });
        setReadPercent(0);
    }, [chapterIndex]);

    if (loading) return (
        <div className="fixed inset-0 flex items-center justify-center" style={{ background: THEMES.Dark.bg }}>
            <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="fixed inset-0 flex flex-col select-none" style={{ background: currentTheme.bg, color: currentTheme.text, fontFamily: FONTS[fontFamily] }}>

            {/* --- Reading Progress Bar --- */}
            <div className="fixed top-0 left-0 w-full h-[3px] z-[100]">
                <motion.div
                    className="h-full"
                    style={{ background: 'linear-gradient(90deg, #8b5cf6, #3b82f6)' }}
                    animate={{ width: `${readPercent}%` }}
                    transition={{ duration: 0.1 }}
                />
            </div>

            {/* --- Top Bar --- */}
            <motion.header
                initial={{ y: -60 }}
                animate={{ y: 0 }}
                className="flex items-center justify-between px-6 py-3 border-b z-50 flex-shrink-0"
                style={{ borderColor: currentTheme.border, background: currentTheme.bg, paddingTop: '6px' }}
            >
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowSidebar(s => !s)}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        title="Toggle Contents"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 opacity-50" />
                        <span className="text-sm font-medium opacity-70 max-w-[200px] truncate">{book?.title}</span>
                        <span className="text-xs opacity-30 mx-1">›</span>
                        <span className="text-sm opacity-50">{chapters[chapterIndex]?.title}</span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-xs opacity-40 hidden md:block">{readPercent}% read</span>
                    <button
                        onClick={() => setShowSettings(s => !s)}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                        title="Settings"
                    >
                        <Settings className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 rounded-lg hover:bg-red-500/20 hover:text-red-400 transition-colors"
                        title="Close reader"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </motion.header>

            <div className="flex flex-1 min-h-0 overflow-hidden">
                {/* --- Sidebar: Table of Contents --- */}
                <AnimatePresence initial={false}>
                    {showSidebar && (
                        <motion.aside
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: 260, opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="flex-shrink-0 h-full overflow-y-auto border-r flex flex-col"
                            style={{ borderColor: currentTheme.border, background: currentTheme.surface }}
                        >
                            {/* Book cover mini */}
                            <div className="p-5 flex items-start gap-3 border-b" style={{ borderColor: currentTheme.border }}>
                                <div className="w-12 h-16 rounded overflow-hidden flex-shrink-0">
                                    {(book?.thumbnailUrl || book?.coverImage) && (
                                        <img src={book.thumbnailUrl || book.coverImage} className="w-full h-full object-cover" alt="" />
                                    )}
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-xs font-bold leading-tight opacity-90 line-clamp-2">{book?.title}</p>
                                    <p className="text-xs opacity-40 mt-1 truncate">{book?.authors?.[0] || book?.author}</p>
                                </div>
                            </div>

                            <div className="p-4">
                                <p className="text-xs font-bold uppercase tracking-widest opacity-40 mb-3">Contents</p>
                                {chapters.map((ch, i) => (
                                    <button
                                        key={i}
                                        onClick={() => goToChapter(i)}
                                        className={`w-full text-left px-3 py-2.5 rounded-lg text-sm mb-1 flex items-center justify-between gap-2 transition-colors ${i === chapterIndex
                                                ? 'bg-purple-500/20 text-purple-300 font-medium'
                                                : 'hover:bg-white/5 opacity-60 hover:opacity-100'
                                            }`}
                                    >
                                        <span className="truncate">{i + 1}. {ch.title}</span>
                                        {i === chapterIndex && <Check className="w-3.5 h-3.5 flex-shrink-0 text-purple-400" />}
                                    </button>
                                ))}
                            </div>
                        </motion.aside>
                    )}
                </AnimatePresence>

                {/* --- Main Reading Area --- */}
                <main
                    ref={scrollRef}
                    onScroll={handleScroll}
                    className="flex-1 overflow-y-auto scroll-smooth"
                >
                    <div className="mx-auto py-12 px-6 md:px-12 max-w-[680px]">
                        <AnimatePresence mode="wait">
                            <motion.article
                                key={chapterIndex}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3 }}
                                style={{ fontSize: FONT_SIZES[fontSize], lineHeight: '1.9', letterSpacing: '0.01em' }}
                            >
                                <h2 className="text-2xl md:text-3xl font-bold mb-8 opacity-90 border-b pb-6" style={{ borderColor: currentTheme.border }}>
                                    Chapter {chapterIndex + 1}: {chapters[chapterIndex]?.title}
                                </h2>

                                {chapters[chapterIndex]?.content.split('\n\n').map((para, i) => {
                                    if (!para.trim() || para.startsWith('#')) return null;
                                    return (
                                        <p key={i} className="mb-6 opacity-80" style={{ textAlign: 'justify' }}>
                                            {para.trim()}
                                        </p>
                                    );
                                })}
                            </motion.article>
                        </AnimatePresence>

                        {/* Chapter Navigation */}
                        <div className="flex items-center justify-between mt-16 pt-8 border-t" style={{ borderColor: currentTheme.border }}>
                            <button
                                onClick={() => goToChapter(Math.max(0, chapterIndex - 1))}
                                disabled={chapterIndex === 0}
                                className="flex items-center gap-2 px-5 py-3 rounded-full border transition-all text-sm font-medium disabled:opacity-30 hover:enabled:bg-white/10"
                                style={{ borderColor: currentTheme.border }}
                            >
                                <ChevronLeft className="w-4 h-4" /> Previous
                            </button>
                            <span className="text-xs opacity-40">{chapterIndex + 1} / {chapters.length}</span>
                            <button
                                onClick={() => goToChapter(Math.min(chapters.length - 1, chapterIndex + 1))}
                                disabled={chapterIndex === chapters.length - 1}
                                className="flex items-center gap-2 px-5 py-3 rounded-full border transition-all text-sm font-medium disabled:opacity-30 hover:enabled:bg-white/10"
                                style={{ borderColor: currentTheme.border }}
                            >
                                Next <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </main>
            </div>

            {/* --- Settings Panel (Slide In) --- */}
            <AnimatePresence>
                {showSettings && (
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25 }}
                        className="fixed top-0 right-0 h-full w-72 border-l z-[200] p-6 flex flex-col gap-6"
                        style={{ background: currentTheme.bg, borderColor: currentTheme.border, color: currentTheme.text }}
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-lg">Reader Settings</h3>
                            <button onClick={() => setShowSettings(false)} className="p-1.5 rounded-lg hover:bg-white/10">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Font Size */}
                        <div className="flex flex-col gap-3">
                            <p className="text-xs uppercase font-bold opacity-40 tracking-widest">Font Size</p>
                            <div className="grid grid-cols-4 gap-2">
                                {Object.keys(FONT_SIZES).map(k => (
                                    <button
                                        key={k}
                                        onClick={() => setFontSize(k)}
                                        className={`py-2 rounded-lg text-sm border transition-colors ${fontSize === k ? 'border-purple-500 bg-purple-500/20 text-purple-300' : 'border-white/10 opacity-50 hover:opacity-100 hover:bg-white/5'}`}
                                    >
                                        {k}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Font Family */}
                        <div className="flex flex-col gap-3">
                            <p className="text-xs uppercase font-bold opacity-40 tracking-widest">Font Family</p>
                            <div className="grid grid-cols-2 gap-2">
                                {Object.keys(FONTS).map(k => (
                                    <button
                                        key={k}
                                        onClick={() => setFontFamily(k)}
                                        className={`py-2 rounded-lg text-sm border transition-colors ${fontFamily === k ? 'border-purple-500 bg-purple-500/20 text-purple-300' : 'border-white/10 opacity-50 hover:opacity-100 hover:bg-white/5'}`}
                                        style={{ fontFamily: FONTS[k] }}
                                    >
                                        {k}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Theme */}
                        <div className="flex flex-col gap-3">
                            <p className="text-xs uppercase font-bold opacity-40 tracking-widest">Theme</p>
                            <div className="flex flex-col gap-2">
                                {Object.keys(THEMES).map(k => (
                                    <button
                                        key={k}
                                        onClick={() => setTheme(k)}
                                        className={`py-2 px-4 rounded-lg text-sm border text-left flex items-center gap-3 transition-all ${theme === k ? 'border-purple-500' : 'border-white/10 opacity-60 hover:opacity-100'}`}
                                        style={{ background: THEMES[k].bg, color: THEMES[k].text }}
                                    >
                                        <span className="w-4 h-4 rounded-full border border-white/20 flex-shrink-0" style={{ background: THEMES[k].text }} />
                                        {k}
                                        {theme === k && <Check className="w-3.5 h-3.5 ml-auto text-purple-400" />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Back to book */}
                        <div className="mt-auto pt-6 border-t" style={{ borderColor: currentTheme.border }}>
                            <Link
                                to={`/book/${id}`}
                                className="block w-full py-2 text-center text-sm opacity-50 hover:opacity-100 transition-opacity"
                                onClick={() => setShowSettings(false)}
                            >
                                ← Back to Book Details
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Reader;
