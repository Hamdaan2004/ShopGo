const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken'); // <-- 1. IMPORT JWT

// Helper function to generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d', // Token remains valid for 30 days
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide a username, email, and password.'
            });
        }

        const userExists = await db.query(
            'SELECT * FROM users WHERE email = $1 OR username = $2',
            [email, username]
        );

        if (userExists.rows.length > 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Username or email already registered.'
            });
        }

        // === SECURE HASHING ===
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        // ======================

        const queryText = `
            INSERT INTO users (username, email, password_hash)
            VALUES ($1, $2, $3)
            RETURNING id, username, email, created_at
        `;
        const result = await db.query(queryText, [username, email, hashedPassword]);
        const newUser = result.rows[0];

        // 2. ATTACH JWT TO REGISTER RESPONSE
        res.status(201).json({
            status: 'success',
            message: 'User registered successfully!',
            user: newUser,
            token: generateToken(newUser.id)
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ status: 'error', message: 'Server Error' });
    }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                status: 'error',
                message: 'Please provide an email and password.'
            });
        }

        // Find user by email
        const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
        const user = result.rows[0];

        // === SECURE PASSWORD COMPARISON ===
        if (!user) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password.'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid email or password.'
            });
        }
        // ==================================

        // 3. ATTACH JWT TO LOGIN RESPONSE
        res.status(200).json({
            status: 'success',
            message: 'Logged in successfully!',
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            },
            token: generateToken(user.id)
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ status: 'error', message: 'Server Error' });
    }
};

module.exports = {
    registerUser,
    loginUser
};