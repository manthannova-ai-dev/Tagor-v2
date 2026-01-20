const express = require('express');
const router = express.Router();
const networkConfig = require('../config/network.config');

// Public endpoint - no auth needed for IoT devices
router.get('/network', (req, res) => {
    res.json({
        apiUrl: networkConfig.getApiUrl(),
        host: networkConfig.API_HOST,
        port: networkConfig.API_PORT,
        isProduction: networkConfig.IS_PRODUCTION
    });
});

module.exports = router;
