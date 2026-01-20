const { AttendanceSession } = require('./src/models');


async function checkActiveSessions() {
    try {
        const sessions = await AttendanceSession.findAll({
            where: { is_active: true }
        });

        console.log(`--- Active Sessions: ${sessions.length} ---`);
        sessions.forEach(s => {
            console.log(`ID: ${s.id} | Topic: ${s.topic} | DeviceID: '${s.device_id}' | Created: ${s.createdAt}`);
        });

        if (sessions.length === 0) {
            console.log("No active sessions found. The Teacher Portal might not be creating them correctly.");
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

checkActiveSessions();
