const { AttendanceRecord } = require('./src/models');
const { Op } = require('sequelize');

async function cleanBadRecords() {
    try {
        const count = await AttendanceRecord.destroy({
            where: {
                student_id: null
            }
        });
        console.log(`Deleted ${count} bad records.`);
    } catch (error) {
        console.error(error);
    }
}

cleanBadRecords();
