const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');

// Import Routes (to be created)
const authRoutes = require('./routes/auth.routes');
const attendanceRoutes = require('./routes/attendance.routes');
const libraryRoutes = require('./routes/library.routes');
const adminRoutes = require('./routes/admin.routes');
const configRoutes = require('./routes/config.routes');
const registrationRoutes = require('./routes/registration.routes');
const registrationCodeRoutes = require('./routes/registrationCode.routes');

const app = express();

app.use(cors({
    origin: true, // Reflect the request origin
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));
app.use(express.json({ limit: '50mb' }));

// Global Logging Middleware
app.use((req, res, next) => {
    const fs = require('fs');
    const logMsg = `${new Date().toISOString()} - ${req.method} ${req.url} from ${req.ip}\n`;
    fs.appendFileSync('../server_debug.log', logMsg);
    console.log(logMsg.trim());
    next();
});


// Basic Route
app.get('/', (req, res) => {
    res.json({ message: 'Tagor-v2 API is running' });
});

app.use('/api/config', configRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/registration', registrationRoutes);
app.use('/api/registration-codes', registrationCodeRoutes);

// 404 Handler
app.use((req, res, next) => {
    res.status(404).json({ message: 'Route not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

module.exports = app;
