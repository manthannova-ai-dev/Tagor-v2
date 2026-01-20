const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendance.controller');
const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.JWT_SECRET || 'tagor_secret_key_123';

// Middleware to verify token
const authenticate = (req, res, next) => {
    // Skip auth for IoT endpoint
    if (req.path.startsWith('/iot/')) {
        return next();
    }

    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Unauthorized' });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            console.error('JWT Error:', err.message);
            return res.status(403).json({ message: 'Forbidden', error: err.message });
        }
        req.user = user;
        next();
    });
};

router.use(authenticate);

router.post('/session', attendanceController.createSession); // Teachers only
router.get('/session/active', attendanceController.getActiveSession); // Get active session for teacher
router.get('/teacher/history', attendanceController.getTeacherHistory); // Past sessions history
router.put('/session/:id/end', attendanceController.endSession);
router.post('/mark', attendanceController.markAttendance);
router.get('/student/history', attendanceController.getStudentAttendance);
router.get('/student/statistics', attendanceController.getStudentStatistics); // New statistics endpoint
router.get('/session/:id/records', attendanceController.getSessionAttendance);

// Admin/Teacher Management Routes
router.put('/record/:id', attendanceController.updateAttendanceRecord);
router.post('/bulk-update', attendanceController.bulkUpdateAttendance);
router.get('/sessions/all', attendanceController.getAllSessions); // For Admin

// Export Routes
router.get('/export/session/:id', attendanceController.exportSessionAttendance);
router.get('/export/all-sessions', attendanceController.exportAllSessions);

// Public route for IoT (No Auth required for simplicity in demo, or use API Key)
router.get('/iot/:deviceId', attendanceController.getIoTStatus);

module.exports = router;
