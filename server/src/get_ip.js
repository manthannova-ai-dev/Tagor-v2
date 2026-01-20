const os = require('os');
const interfaces = os.networkInterfaces();

console.log("Network Interfaces:");
for (const [name, netInterface] of Object.entries(interfaces)) {
    for (const net of netInterface) {
        // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
        if (net.family === 'IPv4' && !net.internal) {
            console.log(`Interface: ${name}`);
            console.log(`  IPv4: ${net.address}`);
        }
    }
}
