const { AttendanceSession } = require('./models');

async function resetSessions() {
    try {
        await AttendanceSession.update({ is_active: false }, { where: {} });
        console.log('All sessions have been deactivated.');
    } catch (error) {
        console.error('Error resetting sessions:', error);
    }
}

resetSessions();
