const express = require('express');
const router = express.Router();
const codeController = require('../controllers/registrationCode.controller');

// Middleware for admin authentication
const authenticateAdmin = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Unauthorized' });
    
    const jwt = require('jsonwebtoken');
    const SECRET_KEY = process.env.JWT_SECRET || 'tagor_secret_key_123';
    
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        if (decoded && (decoded.role === 'admin' || decoded.role === 'principal')) {
            req.user = decoded;
            next();
        } else {
            res.status(403).json({ message: 'Admins only', role: decoded.role });
        }
    } catch (error) {
        console.error('Token verification error:', error.message);
        res.status(401).json({ message: 'Invalid token: ' + error.message });
    }
};

// All routes require admin authentication
router.post('/generate', authenticateAdmin, codeController.generateCodes);
router.get('/', authenticateAdmin, codeController.getAllCodes);
router.delete('/:id', authenticateAdmin, codeController.deleteCode);

module.exports = router;
