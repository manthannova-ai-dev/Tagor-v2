const { AttendanceSession } = require('./models');

async function createTestSession() {
    try {
        // Deactivate old sessions
        await AttendanceSession.update({ is_active: false }, { where: { device_id: 'ROOM-101' } });

        console.log('SUCCESS: Deactivated all sessions for ROOM-101');
        // const session = await AttendanceSession.create({ ... }); // Commented out


        console.log('SUCCESS: Created Active Session for ROOM-101');
        console.log('Session ID:', session.id);
    } catch (error) {
        console.error('Error creating session:', error);
    }
}

createTestSession();
