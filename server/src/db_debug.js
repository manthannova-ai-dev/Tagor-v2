const { User, Student, sequelize } = require('./models');

async function debugDB() {
    const users = await User.findAll();
    const students = await Student.findAll();

    console.log('--- USERS ---');
    users.forEach(u => console.log(`ID: ${u.id}, Role: ${u.role}, Username: ${u.username}`));

    console.log('\n--- STUDENTS ---');
    students.forEach(s => console.log(`ID: ${s.id}, UserID: ${s.user_id}, Name: ${s.name}`));

    process.exit();
}

debugDB();
