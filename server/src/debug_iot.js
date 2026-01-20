const { AttendanceSession } = require('./models');

async function checkSessions() {
    const sessions = await AttendanceSession.findAll({
        where: { device_id: 'ROOM-101', is_active: true }
    });
    console.log('Active Sessions for ROOM-101:', JSON.stringify(sessions, null, 2));
}

checkSessions();
