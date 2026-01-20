const os = require('os');

function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const net of interfaces[name]) {
            // Skip internal and non-IPv4 addresses
            if (net.family === 'IPv4' && !net.internal) {
                return net.address;
            }
        }
    }
    return 'localhost';
}

module.exports = {
    // Use environment variable or auto-detect IP
    API_HOST: process.env.API_HOST || getLocalIP(),
    API_PORT: process.env.API_PORT || 5001,
    
    // For production (AWS)
    IS_PRODUCTION: process.env.NODE_ENV === 'production',
    
    getApiUrl() {
        if (this.IS_PRODUCTION) {
            // AWS domain
            return process.env.API_URL || 'https://api.yourdomain.com';
        }
        // Local network
        return `http://${this.API_HOST}:${this.API_PORT}`;
    }
};
