const express = require('express');
const router = express.Router();
const libraryController = require('../controllers/library.controller');
const jwt = require('jsonwebtoken');

// Auth Middleware (Simplified)
const authenticate = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) next(); else res.status(401).json({ message: 'Unauthorized' });
};
router.use(authenticate);

router.get('/books', libraryController.getBooks);
router.post('/issue', libraryController.issueBook);
router.post('/return', libraryController.returnBook);

module.exports = router;
