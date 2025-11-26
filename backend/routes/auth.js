
const express = require('express');
const bcrypt = require('bcryptjs');
const { authenticator } = require('otplib');
const User = require('../models/user');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ username, email, password: hashedPassword });
        res.status(201).json({ message: 'User created successfully' });
    } catch (e) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (user.twoFactorEnabled) {
            req.session.tempUserId = user._id; // Store user ID temporarily for 2FA verification
            return res.json({ message: '2FA required', twoFactorEnabled: true, userId: user._id });
        }

        req.session.userId = user._id;
        res.json({ message: 'Logged in successfully', twoFactorEnabled: false });
    } catch (e) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/auth/verify-2fa
router.post('/verify-2fa', async (req, res) => {
    const { token } = req.body;
    if (!req.session.tempUserId) {
        return res.status(400).json({ message: 'Not awaiting 2FA verification' });
    }

    try {
        const user = await User.findById(req.session.tempUserId);
        if (!user || !user.twoFactorSecret) {
            return res.status(400).json({ message: '2FA not enabled for this user' });
        }

        const isValid = authenticator.check(token, user.twoFactorSecret);
        if (isValid) {
            req.session.userId = user._id;
            delete req.session.tempUserId;
            // Exclude sensitive data before sending
            const userResponse = user.toObject();
            delete userResponse.password;
            delete userResponse.twoFactorSecret;
            res.json(userResponse);
        } else {
            res.status(401).json({ message: 'Invalid OTP token' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/auth/status
router.get('/status', async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json(null);
    }
    try {
        const user = await User.findById(req.session.userId).select('-password -twoFactorSecret');
        if (!user) {
            return res.status(401).json(null);
        }
        res.json(user);
    } catch (error) {
        res.status(500).json(null);
    }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ message: 'Could not log out, please try again' });
        }
        res.clearCookie('connect.sid'); // The default session cookie name
        res.json({ message: 'Logged out successfully' });
    });
});

module.exports = router;
