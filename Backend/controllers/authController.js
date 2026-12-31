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
        const [users] = await db.execute(
            `SELECT
                u.user_id,
                u.business_id,
                u.full_name,
                u.email,
                u.role,
                b.business_name,
                b.business_type,
                b.email AS business_email,
                b.phone AS business_phone,
                b.address AS business_address
             FROM users u
             JOIN businesses b
                ON u.business_id = b.business_id
             WHERE u.user_id = ?
             AND u.business_id = ?`,
            [req.user.user_id, req.user.business_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User account not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Authenticated user retrieved successfully.',
            user: users[0]
        });

    } catch (error) {
        console.error('Get current user error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve user information.'
        });
    }
};
// Update authenticated user's account details
export const updateAccountProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { full_name, email } = req.body;

        if (!full_name || !email) {
            return res.status(400).json({
                success: false,
                message: 'Full name and email are required.'
            });
        }

        // Check whether another user already uses this email
        const [existingUsers] = await db.execute(
            `SELECT user_id
             FROM users
             WHERE email = ? AND user_id != ?`,
            [email.trim(), userId]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'This email address is already in use.'
            });
        }

        await db.execute(
            `UPDATE users
             SET full_name = ?, email = ?
             WHERE user_id = ? AND business_id = ?`,
            [
                full_name.trim(),
                email.trim(),
                userId,
                req.user.business_id
            ]
        );

        return res.status(200).json({
            success: true,
            message: 'Account details updated successfully.'
        });

    } catch (error) {
        console.error('Account update error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to update account details.'
        });
    }
};


// Change authenticated user's password
export const changePassword = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const businessId = req.user.business_id;

        const { current_password, new_password } = req.body;

        if (!current_password || !new_password) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required.'
            });
        }

        if (new_password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'New password must contain at least 8 characters.'
            });
        }

        const [users] = await db.execute(
            `SELECT password
             FROM users
             WHERE user_id = ? AND business_id = ?`,
            [userId, businessId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User account not found.'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            current_password,
            users[0].password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect.'
            });
        }

        const hashedPassword = await bcrypt.hash(new_password, 12);

        await db.execute(
            `UPDATE users
             SET password = ?
             WHERE user_id = ? AND business_id = ?`,
            [hashedPassword, userId, businessId]
        );

        return res.status(200).json({
            success: true,
            message: 'Password changed successfully.'
        });

    } catch (error) {
        console.error('Password change error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to change password.'
        });
    }
};