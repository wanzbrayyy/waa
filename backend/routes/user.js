
const express = require('express');
const qrcode = require('qrcode');
const { authenticator } = require('otplib');
const User = require('../models/user');
const authMiddleware = require('../middleware/auth.middleware');

const router = express.Router();

// Apply auth middleware to all routes in this file
router.use(authMiddleware);

// PUT /api/user/profile
router.put('/profile', async (req, res) => {
    const { username, email } = req.body;
    try {
        const updatedUser = await User.findByIdAndUpdate(
            req.session.userId, 
            { username, email }, 
            { new: true }
        ).select('-password -twoFactorSecret');
        res.json(updatedUser);
    } catch (error) {
        res.status(500).json({ message: 'Error updating profile' });
    }
});

// POST /api/user/2fa/generate
router.post('/2fa/generate', async (req, res) => {
    try {
        const user = await User.findById(req.session.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const secret = authenticator.generateSecret();
        const otpauth = authenticator.keyuri(user.email, 'FionaBot', secret);

        await User.findByIdAndUpdate(req.session.userId, { twoFactorSecret: secret });

        qrcode.toDataURL(otpauth, (err, imageUrl) => {
            if (err) {
                return res.status(500).json({ message: 'Error generating QR code' });
            }
            res.json({ secret, qrCodeUrl: imageUrl });
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/user/2fa/enable
router.post('/2fa/enable', async (req, res) => {
    const { token, secret } = req.body;
    try {
        const user = await User.findById(req.session.userId);
        if (!user || user.twoFactorSecret !== secret) {
            return res.status(400).json({ message: 'Secret mismatch or user not found' });
        }

        const isValid = authenticator.verify({ token, secret });
        if (isValid) {
            await User.findByIdAndUpdate(req.session.userId, { twoFactorEnabled: true });
            res.json({ success: true });
        } else {
            res.status(400).json({ success: false, message: 'Invalid token' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/user/2fa/disable
router.post('/2fa/disable', async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.session.userId, { 
            twoFactorEnabled: false, 
            twoFactorSecret: null 
        });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
