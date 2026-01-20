const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const jwt = require('jsonwebtoken');

// Auth Middleware (Admin only)
const authenticateAdmin = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Unauthorized' });

    // Basic decode for internal use, real app should verify signature
    const decoded = jwt.decode(token);
    if (decoded && (decoded.role === 'admin' || decoded.role === 'principal')) {
        next();
    } else {
        res.status(403).json({ message: 'Admins only' });
    }
};

router.use(authenticateAdmin);

const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

router.post('/import/students', adminController.bulkImportStudents);
router.post('/import/books', adminController.bulkImportBooks);
router.post('/upload/:type', upload.single('file'), adminController.uploadData);
router.get('/students', adminController.getStudents);
router.post('/promote-year', adminController.promoteStudents);

// User Management Routes
router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);
router.post('/users/:id/reset-password', adminController.resetUserPassword);
router.post('/import/users', adminController.bulkImportUsers);

module.exports = router;
