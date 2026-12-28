import db from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.'
            });
        }
        // Find the registered user
        const [users] = await db.execute(
            `SELECT user_id, business_id, full_name, email, password, role
             FROM users
             WHERE email = ?`,
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const user = users[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        // Generate JWT
        const token = jwt.sign(
            {
                user_id: user.user_id,
                business_id: user.business_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.status(200).json({
            success: true,
            message: 'Login successful!',
            token,
            user: {
                user_id: user.user_id,
                business_id: user.business_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to log in at this time.'
        });
    }
};

// Get current authenticated user's information
export const getCurrentUser = async (req, res) => {
    try {

        const [businesses] = await db.query(
            'SELECT business_name FROM businesses WHERE business_id = ?',
            [req.user.business_id]
        );

        if (businesses.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Business not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Authenticated user retrieved successfully.',
            user: {
                ...req.user,
                business_name: businesses[0].business_name
            }
        });

    } catch (error) {

        console.error('Get current user error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve user information.'
        });

    }
};

