const { AttendanceRecord } = require('./models');

async function listAllRecords() {
    try {
        const records = await AttendanceRecord.findAll();
        console.log(`Total records: ${records.length}`);
        records.forEach(r => {
            console.log(`Record ID: ${r.id} | Session ID: ${r.session_id} | Student ID: ${r.student_id}`);
        });
    } catch (error) {
        console.error(error);
    }
}

listAllRecords();
