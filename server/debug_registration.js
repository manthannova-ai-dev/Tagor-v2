const { sequelize, User, Student } = require('./src/models');

async function debugUsersAndStudents() {
    try {
        await sequelize.authenticate();
        
        console.log('--- ALL USERS ---');
        const users = await User.findAll();
        users.forEach(u => console.log(`ID: ${u.id}, Username: ${u.username}, Role: ${u.role}`));

        console.log('\n--- ALL STUDENTS ---');
        const students = await Student.findAll();
        students.forEach(s => console.log(`ID: ${s.id}, Name: ${s.name}, Roll: ${s.roll_no}, UserID: ${s.user_id}`));

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
    }
}

debugUsersAndStudents();
