const app = require('./app');
const { sequelize } = require('./models'); // Import from models/index.js
const PORT = process.env.PORT || 5001;

process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION:', err);
});

process.on('unhandledRejection', (reason, p) => {
    console.error('UNHANDLED REJECTION:', reason);
});

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Sync models (force: true drops tables, alter: true updates)
        // In production, use migrations. For dev, alter is okay.
        await sequelize.sync();
        console.log('Models synced.');

        const server = app.listen(PORT, '0.0.0.0', () => {
            // Server started
            console.log(`Server running on port ${PORT}`);
        });
        server.on('error', (e) => console.error('Server Error:', e));
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
}

startServer();
