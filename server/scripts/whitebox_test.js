/**
 * WHITE-BOX TEST SUITE — ebook-store-prototype (MySQL/Sequelize)
 * Run: node server/scripts/whitebox_test.js
 *
 * Tests in order:
 *  1. Environment variables loaded
 *  2. MySQL connection (sequelize.authenticate)
 *  3. Table sync (Books, Users, UserPurchases created)
 *  4. Book CRUD (create / findByPk / findAll / update / destroy)
 *  5. User creation + bcrypt password hook
 *  6. User.matchPassword()
 *  7. JWT generation & verification (auth logic)
 *  8. Google Books service (module loads, handles missing key gracefully)
 *  9. Seed script (inserts static books via findOrCreate)
 * 10. Summary report
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { sequelize, connectDB } = require('../config/db');
const { User, Book } = require('../models');
const jwt = require('jsonwebtoken');

// ─── Helpers ─────────────────────────────────────────────────────────────────
let passed = 0, failed = 0;
const results = [];

function test(name, fn) {
    return Promise.resolve()
        .then(fn)
        .then(() => {
            console.log(`  ✅  ${name}`);
            results.push({ name, status: 'PASS' });
            passed++;
        })
        .catch(err => {
            console.log(`  ❌  ${name}`);
            console.log(`       └─ ${err.message}`);
            results.push({ name, status: 'FAIL', error: err.message });
            failed++;
        });
}

function assert(condition, msg) {
    if (!condition) throw new Error(msg || 'Assertion failed');
}

// ─── Test Runner ──────────────────────────────────────────────────────────────
async function run() {
    console.log('\n╔══════════════════════════════════════════════╗');
    console.log('║   WHITEBOX TEST — EBook Store (MySQL)        ║');
    console.log('╚══════════════════════════════════════════════╝\n');

    // ── 1. Env vars ──────────────────────────────────────────────────────────
    console.log('📋 [1] Environment Variables');
    await test('PORT is defined', () => assert(process.env.PORT, 'PORT missing'));
    await test('JWT_SECRET is defined', () => assert(process.env.JWT_SECRET, 'JWT_SECRET missing'));
    await test('DB_NAME is defined', () => assert(process.env.DB_NAME, 'DB_NAME missing'));
    await test('DB_HOST defaults to localhost', () => assert(process.env.DB_HOST || 'localhost'));
    await test('GOOGLE_BOOKS_API_KEY present', () => assert(process.env.GOOGLE_BOOKS_API_KEY, 'API key missing'));

    // ── 2. DB Connection ─────────────────────────────────────────────────────
    console.log('\n🔌 [2] MySQL Connection (WAMP)');
    await test('sequelize.authenticate() succeeds', async () => {
        await sequelize.authenticate();
    });

    // ── 3. Table Sync ────────────────────────────────────────────────────────
    console.log('\n🗄️  [3] Table Sync');
    await test('sequelize.sync() creates/verifies tables', async () => {
        await sequelize.sync();
    });

    await test('Books table exists in DB', async () => {
        const [rows] = await sequelize.query("SHOW TABLES LIKE 'Books'");
        assert(rows.length > 0, 'Books table not found');
    });

    await test('Users table exists in DB', async () => {
        const [rows] = await sequelize.query("SHOW TABLES LIKE 'Users'");
        assert(rows.length > 0, 'Users table not found');
    });

    await test('UserPurchases junction table exists', async () => {
        const [rows] = await sequelize.query("SHOW TABLES LIKE 'UserPurchases'");
        assert(rows.length > 0, 'UserPurchases table not found');
    });

    // ── 4. Book CRUD ─────────────────────────────────────────────────────────
    console.log('\n📚 [4] Book CRUD');
    let testBook;

    await test('Book.create() inserts a record', async () => {
        testBook = await Book.create({
            title: '__WHITEBOX_TEST_BOOK__',
            author: 'Test Author',
            authors: ['Test Author'],
            category: 'Testing',
            description: 'Auto-generated for white-box test',
            price: 7.77,
            averageRating: 4.2,
            thumbnailUrl: 'https://placehold.co/200x300',
        });
        assert(testBook.id, 'No id assigned after create');
    });

    await test('Book.findByPk() retrieves by primary key', async () => {
        if (!testBook) throw new Error('Skipped — no book created');
        const found = await Book.findByPk(testBook.id);
        assert(found && found.title === '__WHITEBOX_TEST_BOOK__', 'Book not found or title mismatch');
    });

    await test('Book.findAll() with Op.like search works', async () => {
        const { Op } = require('sequelize');
        const books = await Book.findAll({
            where: { title: { [Op.like]: '%WHITEBOX%' } }
        });
        assert(books.length >= 1, 'Search returned 0 results');
    });

    await test('book.update() changes a field', async () => {
        if (!testBook) throw new Error('Skipped — no book created');
        await testBook.update({ price: 9.99 });
        const refreshed = await Book.findByPk(testBook.id);
        assert(Math.abs(refreshed.price - 9.99) < 0.01, `Price not updated: got ${refreshed.price}`);
    });

    await test('Book.toJSON() includes _id alias and cover', () => {
        if (!testBook) throw new Error('Skipped — no book created');
        const json = testBook.toJSON();
        assert(json._id === testBook.id, '_id alias missing');
        assert(json.cover, 'cover field missing');
    });

    await test('Book.findAndCountAll() pagination works', async () => {
        const result = await Book.findAndCountAll({ limit: 5, offset: 0 });
        assert(typeof result.count === 'number', 'count is not a number');
        assert(Array.isArray(result.rows), 'rows is not an array');
    });

    await test('book.destroy() removes the record', async () => {
        if (!testBook) throw new Error('Skipped — no book created');
        await testBook.destroy();
        const gone = await Book.findByPk(testBook.id);
        assert(!gone, 'Book still exists after destroy');
    });

    // ── 5. User Creation + bcrypt hook ───────────────────────────────────────
    console.log('\n👤 [5] User Model + bcrypt password hook');
    let testUser;
    const testEmail = `whitebox_${Date.now()}@test.local`;
    const plainPassword = 'TestPass123!';

    await test('User.create() triggers beforeSave bcrypt hook', async () => {
        testUser = await User.create({
            name: 'Whitebox Tester',
            email: testEmail,
            password: plainPassword,
        });
        assert(testUser.id, 'No id assigned');
        assert(testUser.password !== plainPassword, 'Password not hashed!');
        assert(testUser.password.startsWith('$2'), 'Not a valid bcrypt hash');
    });

    // ── 6. matchPassword ─────────────────────────────────────────────────────
    console.log('\n🔐 [6] User.matchPassword()');
    await test('matchPassword() returns true for correct password', async () => {
        if (!testUser) throw new Error('Skipped — no user created');
        const match = await testUser.matchPassword(plainPassword);
        assert(match === true, 'matchPassword returned false for correct password');
    });

    await test('matchPassword() returns false for wrong password', async () => {
        if (!testUser) throw new Error('Skipped — no user created');
        const match = await testUser.matchPassword('WRONG_PASSWORD');
        assert(match === false, 'matchPassword returned true for wrong password');
    });

    await test('User.toJSON() hides password field', () => {
        if (!testUser) throw new Error('Skipped — no user created');
        const json = testUser.toJSON();
        assert(!json.password, 'password is exposed in toJSON output');
        assert(json._id === testUser.id, '_id alias missing');
    });

    await test('User.findOne({ where: { email } }) works', async () => {
        const found = await User.findOne({ where: { email: testEmail } });
        assert(found && found.id === testUser.id, 'findOne returned wrong user');
    });

    // ── 7. JWT logic ─────────────────────────────────────────────────────────
    console.log('\n🪙  [7] JWT Generation & Verification');
    let token;
    await test('jwt.sign() produces a valid token', () => {
        token = jwt.sign({ id: 9999 }, process.env.JWT_SECRET, { expiresIn: '1m' });
        assert(token && token.split('.').length === 3, 'Invalid JWT format');
    });

    await test('jwt.verify() decodes token correctly', () => {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        assert(decoded.id === 9999, `id mismatch: got ${decoded.id}`);
    });

    await test('jwt.verify() throws for tampered token', () => {
        let threw = false;
        try { jwt.verify(token + 'tampered', process.env.JWT_SECRET); }
        catch (e) { threw = true; }
        assert(threw, 'Did not throw for tampered token');
    });

    // ── 8. Google Books Service ───────────────────────────────────────────────
    console.log('\n🌐 [8] Google Books Service');
    await test('fetchBooksForCategory module loads without error', () => {
        const svc = require('../services/googleBooksService');
        assert(typeof svc.fetchBooksForCategory === 'function', 'export missing');
    });

    await test('fetchBooksForCategory returns array (with API key)', async () => {
        if (!process.env.GOOGLE_BOOKS_API_KEY) {
            console.log('         ⚠️  No API key — testing graceful skip');
            const svc = require('../services/googleBooksService');
            const origKey = process.env.GOOGLE_BOOKS_API_KEY;
            delete process.env.GOOGLE_BOOKS_API_KEY;
            const result = await svc.fetchBooksForCategory('fiction', 'Fiction', 2);
            process.env.GOOGLE_BOOKS_API_KEY = origKey;
            assert(Array.isArray(result) && result.length === 0, 'Should return [] with no key');
            return;
        }
        const svc = require('../services/googleBooksService');
        const books = await svc.fetchBooksForCategory('fiction novel', 'Fiction', 3);
        assert(Array.isArray(books), 'Result is not an array');
        console.log(`         └─ ${books.length} book(s) fetched from Google Books API`);
    });

    // ── 9. Seed (findOrCreate idempotency) ───────────────────────────────────
    console.log('\n🌱 [9] Seed / findOrCreate Idempotency');
    await test('Book.findOrCreate does not duplicate on 2nd call', async () => {
        const payload = { title: '__FoC_TEST__', author: 'FoC Robot', authors: ['FoC Robot'], category: 'Test', description: 'x', price: 1.11, averageRating: 3.5, thumbnailUrl: 'https://placehold.co/1x1' };
        const [b1, created1] = await Book.findOrCreate({ where: { title: '__FoC_TEST__' }, defaults: payload });
        const [b2, created2] = await Book.findOrCreate({ where: { title: '__FoC_TEST__' }, defaults: payload });
        assert(b1.id === b2.id, 'Different records returned — duplicated!');
        assert(created2 === false, 'created2 should be false on 2nd call');
        // Cleanup
        await b1.destroy();
    });

    // ── Cleanup test user ────────────────────────────────────────────────────
    if (testUser) {
        try { await testUser.destroy(); } catch (_) {}
    }

    // ── 10. Summary ──────────────────────────────────────────────────────────
    const total = passed + failed;
    console.log('\n╔══════════════════════════════════════════════╗');
    console.log(`║  RESULTS: ${passed}/${total} passed   ${failed > 0 ? `(${failed} FAILED)` : '(ALL GREEN ✅)'}`.padEnd(48) + '║');
    console.log('╚══════════════════════════════════════════════╝\n');

    if (failed > 0) {
        console.log('Failed tests:');
        results.filter(r => r.status === 'FAIL').forEach(r => {
            console.log(`  ❌ ${r.name}: ${r.error}`);
        });
        console.log('');
    }

    await sequelize.close();
    process.exit(failed > 0 ? 1 : 0);
}

run().catch(err => {
    console.error('\n💥 Unhandled error in test runner:', err.message);
    process.exit(1);
});
