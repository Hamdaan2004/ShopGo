const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware'); // <-- Import middleware

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected route test
router.get('/profile', protect, (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'Welcome to your private profile!',
        user: req.user
    });
});

module.exports = router;