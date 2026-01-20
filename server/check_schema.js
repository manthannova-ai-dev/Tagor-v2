const { sequelize } = require('./src/models');

async function checkSchema() {
    try {
        const [results, metadata] = await sequelize.query("PRAGMA table_info(AttendanceRecords);");
        console.log(JSON.stringify(results, null, 2));
    } catch (error) {
        console.error(error);
    }
}

checkSchema();
