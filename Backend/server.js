import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Welcome route
app.get('/', (req, res) => {
    res.send('Welcome to GhTrack API!');
});

// Database connection test
app.get('/api/test-db', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.json({
            success: true,
            message: 'GhTrack database connected successfully!'
        });
    } catch (error) {
        console.error('Database error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Database connection failed.'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`GhTrack server running on http://localhost:${PORT}`);
});