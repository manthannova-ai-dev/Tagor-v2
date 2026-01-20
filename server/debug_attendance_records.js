const { AttendanceRecord, Student, User } = require('./src/models');

async function debugAttendance() {
    try {
        console.log("Fetching all attendance records...");
        const records = await AttendanceRecord.findAll({
            include: [{ model: Student }]
        });

        console.log(`Found ${records.length} records.`);
        
        records.forEach(r => {
            console.log(`Record ID: ${r.id}, Student ID: ${r.student_id}, Student Name: ${r.Student ? r.Student.name : 'NULL'}`);
        });

    } catch (error) {
        console.error("Error:", error);
    }
}

debugAttendance();
