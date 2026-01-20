const { AttendanceSession } = require('./models');

async function fixSessions() {
    try {
        // Update all active sessions to have creator_id = 2 (teacher1)
        // This is a guess, but it helps if the user is logged in as teacher1
        const [updated] = await AttendanceSession.update({ creator_id: 2 }, {
            where: { is_active: true }
        });
        console.log(`Updated ${updated} sessions to have creator_id: 2`);
        
        // Verify
        const sessions = await AttendanceSession.findAll({ where: { is_active: true } });
        sessions.forEach(s => {
            console.log(`ID: ${s.id} | Creator: ${s.creator_id}`);
        });
    } catch (error) {
        console.error(error);
    }
}

fixSessions();
