import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import db from './config/db.js';
import businessRoutes from './routes/businessRoutes.js';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import salesRoutes from './routes/salesRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
//business routes
app.use('/api/businesses', businessRoutes);

// Authentication routes
app.use('/api/auth', authRoutes);
// Category routes
app.use('/api/categories', categoryRoutes);
//Product routes
app.use('/api/products', productRoutes);
// Sales routes
app.use('/api/sales', salesRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/dashboard', dashboardRoutes);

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