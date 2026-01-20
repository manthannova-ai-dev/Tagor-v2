const { AttendanceRecord, Student } = require('./models');

async function testControllerLogic() {
    const sessionId = '8db035bd-0d1f-4ae7-8031-a9bc5fd4ee3d'; // The session ID we know has records
    console.log(`Fetching records for session: ${sessionId}`);
    
    try {
        const records = await AttendanceRecord.findAll({
            where: { session_id: sessionId },
            include: [{ model: Student }],
            order: [['scan_timestamp', 'DESC']]
        });

        console.log(`Found ${records.length} records.`);
        if (records.length > 0) {
            console.log('First record:', JSON.stringify(records[0], null, 2));
        } else {
            console.log('No records found. Checking if any records exist for this session without include...');
            const rawRecords = await AttendanceRecord.findAll({
                where: { session_id: sessionId }
            });
            console.log(`Raw records count: ${rawRecords.length}`);
        }
    } catch (error) {
        console.error('Error executing query:', error);
    }
}

testControllerLogic();
