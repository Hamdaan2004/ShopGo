const jwt = require('jsonwebtoken');
const db = require('../config/db');

const protect = async (req, res, next) => {
    let token;

    // Check if token exists in the Authorization header and starts with 'Bearer'
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Extract the token string from "Bearer <token>"
            token = req.headers.authorization.split(' ')[1];

            // Verify token using our secret key
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Fetch the user from the database using the ID from the token payload
            const result = await db.query(
                'SELECT id, username, email, created_at FROM users WHERE id = $1',
                [decoded.id]
            );

            if (result.rows.length === 0) {
                return res.status(401).json({ status: 'error', message: 'Not authorized, user not found' });
            }

            // Attach user data to the request object so downstream routes can use it
            req.user = result.rows[0];
            
            // Move to the next middleware or controller
            next();
        } catch (error) {
            console.error('Token verification failed:', error.message);
            return res.status(401).json({ status: 'error', message: 'Not authorized, token invalid or expired' });
        }
    }

    if (!token) {
        return res.status(401).json({ status: 'error', message: 'Not authorized, no token provided' });
    }
};

module.exports = { protect };