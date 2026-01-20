const { AttendanceSession } = require('./models');

async function listAllActiveSessions() {
    const sessions = await AttendanceSession.findAll({
        where: { is_active: true }
    });
    sessions.forEach(s => {
        console.log(`ID: ${s.id} | Topic: ${s.topic} | Creator: ${s.creator_id} | CreatedAt: ${s.createdAt} | Active: ${s.is_active}`);
    });
}

listAllActiveSessions();
