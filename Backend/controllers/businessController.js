import db from '../config/db.js';
import bcrypt from 'bcryptjs';

export const registerBusiness = async (req, res) => {
    try {
        const {
            business_name,
            business_type,
            email,
            phone,
            address,
            full_name,
            password
        } = req.body;

        // Validate required fields
        if (!business_name || !email || !full_name || !password) {
            return res.status(400).json({
                success: false,
                message: 'Business name, email, full name and password are required.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters.'
            });
        }

        // Check whether the business email already exists
        const [existingBusiness] = await db.execute(
            'SELECT business_id FROM businesses WHERE email = ?',
            [email]
        );

        if (existingBusiness.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'A business with this email already exists.'
            });
        }
        // Check whether the email already belongs to a user
const [existingUser] = await db.execute(
    'SELECT user_id FROM users WHERE email = ?',
    [email]
);

if (existingUser.length > 0) {
    return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
    });
}

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Start database transaction
        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            // Create business
            const [businessResult] = await connection.execute(
                `INSERT INTO businesses
                (business_name, business_type, email, phone, address)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    business_name,
                    business_type || null,
                    email,
                    phone || null,
                    address || null
                ]
            );

            const businessId = businessResult.insertId;

            // Create business owner
            await connection.execute(
                `INSERT INTO users
                (business_id, full_name, email, password, role)
                VALUES (?, ?, ?, ?, 'owner')`,
                [businessId, full_name, email, hashedPassword]
            );

            await connection.commit();

            return res.status(201).json({
                success: true,
                message: 'Business registered successfully!',
                business_id: businessId
            });

        } catch (error) {
            await connection.rollback();
            throw error;

        } finally {
            connection.release();
        }

    } catch (error) {
        console.error('Registration error:', error.message);
        
         // Handle duplicate email errors from the database
    if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            success: false,
            message: 'An account with this email already exists.'
        });
    }

        return res.status(500).json({
            success: false,
            message: 'Unable to register business at this time.'
        });
    }
};
// Update business profile
export const updateBusinessProfile = async (req, res) => {
    try {
        const businessId = req.user.business_id;

        // Only business owners can update business information
        if (req.user.role !== 'owner') {
            return res.status(403).json({
                success: false,
                message: 'Only business owners can update business information.'
            });
        }

        const {
            business_name,
            business_type,
            email,
            phone,
            address
        } = req.body;

        if (!business_name || !email) {
            return res.status(400).json({
                success: false,
                message: 'Business name and email are required.'
            });
        }

        // Check whether another business already uses this email
        const [existingBusiness] = await db.execute(
            `SELECT business_id
             FROM businesses
             WHERE email = ? AND business_id != ?`,
            [email, businessId]
        );

        if (existingBusiness.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Another business already uses this email.'
            });
        }

        await db.execute(
            `UPDATE businesses
             SET business_name = ?,
                 business_type = ?,
                 email = ?,
                 phone = ?,
                 address = ?
             WHERE business_id = ?`,
            [
                business_name.trim(),
                business_type || null,
                email.trim(),
                phone || null,
                address || null,
                businessId
            ]
        );

        return res.status(200).json({
            success: true,
            message: 'Business profile updated successfully.'
        });

    } catch (error) {
        console.error('Business profile update error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to update business profile.'
        });
    }
};