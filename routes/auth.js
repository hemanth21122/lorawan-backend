const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// Signup
router.post('/signup', async (req, res) => {
    try {
        const { fullName, email, password, photoUrl } = req.body;
        
        // Generate username from email if not provided
        const username = email.split('@')[0];

        // Check if user already exists
        const existingUser = await User.findOne({ 
            $or: [
                { email },
                { username }
            ]
        });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Create new user and ensure it's properly saved
        const user = new User({ fullName, email, username, password, photoUrl });
        await user.save();
        
        // Double-check that the user was saved with correct password
        const savedUser = await User.findById(user._id);
        if (!savedUser) {
            return res.status(500).json({ error: 'Failed to create user' });
        }

        // Generate token
        const token = jwt.sign(
            { userId: savedUser._id, email: savedUser.email },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                photoUrl: user.photoUrl
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Check username
router.post('/check-username', async (req, res) => {
    try {
        const { username } = req.body;
        const user = await User.findOne({ $or: [
            { username },
            { email: username + '@gmail.com' },
            // Extract username from email for reverse lookup
            { email: new RegExp(`^${username}@`) }
        ]});
        
        if (!user) {
            return res.status(404).json({ error: 'Username not found' });
        }
        
        res.json({ email: user.email });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email or username
        const user = await User.findOne({
            $or: [
                { email },
                { username: email }, // Try the email field as username
                // If it looks like a username, try common email patterns
                { email: !email.includes('@') ? email + '@gmail.com' : email }
            ]
        });
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check password
        const isValid = await user.comparePassword(password);
        if (!isValid) {
            console.log('Password validation failed for user:', email);
            return res.status(401).json({ error: 'Invalid password' });
        }

        // Generate token
        const token = jwt.sign(
            { userId: user._id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                photoUrl: user.photoUrl
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Verify token
router.get('/verify', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                photoUrl: user.photoUrl
            }
        });
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
});

module.exports = router;