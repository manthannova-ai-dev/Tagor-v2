const { User, Student, sequelize } = require('./models');

async function checkDB() {
    try {
        const user = await User.findOne({ where: { username: 'student1' } });
        console.log('User Found:', user ? `YES (ID: ${user.id}, Role: ${user.role})` : 'NO');

        if (user) {
            const student = await Student.findOne({ where: { user_id: user.id } });
            console.log('Student Found:', student ? 'YES' : 'NO');
        }
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

checkDB();
