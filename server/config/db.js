const { Sequelize } = require('sequelize');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const sequelize = new Sequelize(
    process.env.DB_NAME || 'ebook_store',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
        host: process.env.DB_HOST || 'localhost',
        dialect: 'mysql',
        logging: false,
    }
);

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log(`MySQL Connected successfully.`);
        // Note: Models must be defined before calling sync()
        require('../models'); // ensuring all models are loaded and associated before sync
        await sequelize.sync(); // Sync models with database
    } catch (error) {
        console.error(`Error connecting to MySQL: ${error.message}`);
        console.log('Please ensure WAMP is running and a database named "ebook_store" is created in phpMyAdmin.');
        process.exit(1);
    }
};

module.exports = { sequelize, connectDB };
