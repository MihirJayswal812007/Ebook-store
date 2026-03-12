/**
 * Seed script: node scripts/seedBooks.js
 * Fetches books from Google Books API (if API key set) or uses
 * a rich curated static dataset as fallback, then inserts into MySQL.
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { sequelize, connectDB } = require('../config/db');
const { Book } = require('../models');
const { fetchBooksForCategory } = require('../services/googleBooksService');

const CATEGORIES = [
    { query: 'science fiction novel', label: 'Sci-Fi' },
    { query: 'fantasy epic', label: 'Fantasy' },
    { query: 'technology programming', label: 'Technology' },
    { query: 'business leadership', label: 'Business' },
    { query: 'self help mindset', label: 'Self Help' },
    { query: 'history biography', label: 'History' },
    { query: 'mystery thriller', label: 'Mystery' },
];

const STATIC_BOOKS = [
    { title: "The Silent Nebula", authors: ["Elena Vance"], category: "Sci-Fi", description: "In the year 3042, humanity has colonized the far reaches of the galaxy. But when a silent nebula starts swallowing star systems whole, one rogue captain must find the source before Earth is next.", thumbnailUrl: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?q=80&w=600", price: 14.99, averageRating: 4.8, pageCount: 342, publishedDate: "2021" },
    { title: "Algorithms of Power", authors: ["Dr. Aris Thorne"], category: "Technology", description: "A deep dive into how modern AI algorithms shape our society, politics, and daily lives. A must-read for anyone interested in the intersection of tech and humanity.", thumbnailUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=600", price: 24.99, averageRating: 4.5, pageCount: 290, publishedDate: "2022" },
    { title: "Echoes of the Crown", authors: ["Seraphina Locke"], category: "Fantasy", description: "An epic high fantasy tale of a forgotten heir trying to reclaim a throne built on lies and dark magic. Dragons, political intrigue and ancient prophecies collide.", thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600", price: 19.99, averageRating: 4.9, pageCount: 512, publishedDate: "2020" },
    { title: "Mindful Leading", authors: ["James Clear"], category: "Business", description: "Practical strategies to lead with empathy, focus, and clarity in a fast-paced corporate world. Transform your management style from reactive to intentional.", thumbnailUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=600", price: 12.99, averageRating: 4.3, pageCount: 224, publishedDate: "2019" },
    { title: "Quantum Paradox", authors: ["Isaac Asimov Jr."], category: "Sci-Fi", description: "A hard sci-fi thriller exploring the consequences of instantaneous inter-dimensional travel. What happens when two versions of you exist simultaneously?", thumbnailUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600", price: 16.99, averageRating: 4.7, pageCount: 388, publishedDate: "2023" },
    { title: "The Art of Simplicity", authors: ["Marie Kondo"], category: "Self Help", description: "Declutter your mind, your code, and your life with proven minimalist philosophies. More than tidying — it's about intentional living.", thumbnailUrl: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?q=80&w=600", price: 9.99, averageRating: 4.6, pageCount: 178, publishedDate: "2021" },
    { title: "The Iron Covenant", authors: ["R.A. Salvatore"], category: "Fantasy", description: "A band of unlikely heroes must forge an alliance across warring kingdoms to prevent an ancient evil from consuming the land. A tale of loyalty and sacrifice.", thumbnailUrl: "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?q=80&w=600", price: 17.99, averageRating: 4.6, pageCount: 456, publishedDate: "2022" },
    { title: "Deep Work", authors: ["Cal Newport"], category: "Business", description: "Rules for focused success in a distracted world. Learn how to cultivate a deep work ethic that produces rare and valuable results in your professional life.", thumbnailUrl: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=600", price: 14.99, averageRating: 4.8, pageCount: 296, publishedDate: "2016" },
    { title: "Neural Horizons", authors: ["Turing Chen"], category: "Technology", description: "A comprehensive guide to building neural networks from scratch. Covers everything from perceptrons to transformers with practical Python examples.", thumbnailUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=600", price: 29.99, averageRating: 4.7, pageCount: 520, publishedDate: "2023" },
    { title: "The Last Archaeologist", authors: ["Zara Osei"], category: "Mystery", description: "When a priceless artifact goes missing from the British Museum, Dr. Maya Shah must navigate a web of lies spanning three continents and five centuries.", thumbnailUrl: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?q=80&w=600", price: 13.99, averageRating: 4.4, pageCount: 312, publishedDate: "2022" },
    { title: "Atomic Architecture", authors: ["Frank Lloyd Jr."], category: "Technology", description: "How to design software systems that are resilient, scalable, and elegant. Patterns from the greatest buildings in the world applied to code architecture.", thumbnailUrl: "https://images.unsplash.com/photo-1486325212027-8081e485255e?q=80&w=600", price: 22.99, averageRating: 4.5, pageCount: 340, publishedDate: "2021" },
    { title: "Children of the Storm", authors: ["Lyra Montague"], category: "Sci-Fi", description: "A generation ship carrying humanity's last survivors floats through the void. When children start showing inexplicable powers, the mission's true purpose is questioned.", thumbnailUrl: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=600", price: 15.99, averageRating: 4.6, pageCount: 410, publishedDate: "2023" },
    { title: "The Phoenix Protocol", authors: ["Marcus Steel"], category: "Mystery", description: "A cybersecurity expert is pulled into a deadly conspiracy when encrypted messages from a dead colleague begin arriving in her inbox.", thumbnailUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=600", price: 11.99, averageRating: 4.3, pageCount: 288, publishedDate: "2020" },
    { title: "Empire of the Mind", authors: ["Noah Harari"], category: "History", description: "A sweeping narrative of history through the lens of human cognition — how our ability to believe shared fictions built civilizations and tore them down.", thumbnailUrl: "https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=600", price: 18.99, averageRating: 4.9, pageCount: 498, publishedDate: "2019" },
    { title: "Shadow Markets", authors: ["Elena Kraft"], category: "Business", description: "A riveting investigation into the underground economy — black markets, grey-market finance, and the surprising ways informal economies sustain billions.", thumbnailUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=600", price: 16.99, averageRating: 4.4, pageCount: 320, publishedDate: "2022" },
    { title: "The Mindful Coder", authors: ["Dev Patel"], category: "Self Help", description: "Burnout, imposter syndrome, and the infinite scroll of tech — a programmer's guide to building a sustainable, fulfilling career in software.", thumbnailUrl: "https://images.unsplash.com/photo-1512314889357-e157c22f938d?q=80&w=600", price: 10.99, averageRating: 4.7, pageCount: 212, publishedDate: "2023" },
    { title: "Glass Gardens", authors: ["Sofia Reyes"], category: "Fantasy", description: "A greenhouse keeper in a dying world discovers that plants can absorb memories — and that the last forest holds the secret to saving their civilization.", thumbnailUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=600", price: 13.99, averageRating: 4.8, pageCount: 376, publishedDate: "2021" },
    { title: "The Turing Heist", authors: ["Leo Finch"], category: "Mystery", description: "A master thief hires a legendary AI researcher to help steal the world's most advanced artificial intelligence — with catastrophic consequences neither expected.", thumbnailUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600", price: 14.99, averageRating: 4.5, pageCount: 354, publishedDate: "2022" },
    { title: "The Founder's Paradox", authors: ["Sam Altman"], category: "Business", description: "Why do the same personality traits that make founders brilliantly successful also lead to catastrophic failure? A psychological study of tech entrepreneurship.", thumbnailUrl: "https://images.unsplash.com/photo-1559526324-593bc073d938?q=80&w=600", price: 19.99, averageRating: 4.6, pageCount: 264, publishedDate: "2023" },
    { title: "Starborne", authors: ["Amara Diallo"], category: "Sci-Fi", description: "A jazz musician in 2180 discovers that music composed in space has the ability to alter the laws of physics — and that corporations are willing to kill for that secret.", thumbnailUrl: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?q=80&w=600", price: 15.99, averageRating: 4.7, pageCount: 430, publishedDate: "2022" },
    { title: "The Alchemist's Code", authors: ["Reza Tehrani"], category: "History", description: "A historian uncovers a cipher hidden in Renaissance paintings that reveals a secret order of scholars who preserved knowledge through Europe's darkest ages.", thumbnailUrl: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=600", price: 17.99, averageRating: 4.5, pageCount: 392, publishedDate: "2020" },
    { title: "Flow State", authors: ["Mihaly C."], category: "Self Help", description: "The psychology of optimal experience — how to enter states of deep focus and creativity that transform both work and personal fulfillment.", thumbnailUrl: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=600", price: 11.99, averageRating: 4.8, pageCount: 248, publishedDate: "2018" },
    { title: "Web of Worlds", authors: ["Indira Singh"], category: "Fantasy", description: "A cartographer discovers that maps can be portals — and that someone is systematically erasing entire worlds from the fabric of reality, one map at a time.", thumbnailUrl: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=600", price: 16.99, averageRating: 4.7, pageCount: 468, publishedDate: "2021" },
    { title: "Zero to One Million", authors: ["Peter Thiel"], category: "Business", description: "How to build businesses that create entirely new categories — and why competition is for losers. A counterintuitive guide to startup thinking.", thumbnailUrl: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?q=80&w=600", price: 13.99, averageRating: 4.4, pageCount: 210, publishedDate: "2019" },
    { title: "The Forgotten War", authors: ["Winston Clarke"], category: "History", description: "A meticulously researched account of a conflict that shaped modern borders — yet barely appears in history books. Why some wars are erased from memory.", thumbnailUrl: "https://images.unsplash.com/photo-1580943943004-6a4697b70059?q=80&w=600", price: 21.99, averageRating: 4.6, pageCount: 580, publishedDate: "2020" },
];

async function seedBooks() {
    try {
        await connectDB();
        console.log('✅ Connected to MySQL Database');

        let booksToInsert = [];

        // Try Google Books API first
        if (process.env.GOOGLE_BOOKS_API_KEY) {
            console.log('🌐 Fetching from Google Books API...');
            for (const cat of CATEGORIES) {
                const books = await fetchBooksForCategory(cat.query, cat.label, 8);
                console.log(`  └─ ${cat.label}: ${books.length} books fetched`);
                booksToInsert.push(...books);
            }
        } else {
            console.log('⚠️  No GOOGLE_BOOKS_API_KEY found — using curated static dataset');
        }

        // If no API books, use static
        if (booksToInsert.length === 0) {
            booksToInsert = STATIC_BOOKS.map(b => ({
                ...b,
                author: b.authors[0],
                coverImage: b.thumbnailUrl,
                rating: b.averageRating,
            }));
        }

        // Upsert (prevent duplicates)
        let inserted = 0, skipped = 0;
        for (const book of booksToInsert) {
            try {
                const filter = book.googleBooksId
                    ? { googleBooksId: book.googleBooksId }
                    : { title: book.title, author: book.author };

                const [instance, created] = await Book.findOrCreate({
                    where: filter,
                    defaults: book
                });
                
                if (!created) {
                    await instance.update(book);
                    skipped++;
                } else {
                    inserted++;
                }
            } catch (err) {
                console.error(err);
            }
        }

        console.log(`\n🎉 Seed complete! ${inserted} new books inserted, ${skipped} updated`);
        process.exit(0);
    } catch (err) {
        console.error('❌ Seed failed:', err.message);
        process.exit(1);
    }
}

seedBooks();
