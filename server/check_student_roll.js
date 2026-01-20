const { sequelize, Student, User } = require('./src/models');

async function checkStudent() {
    try {
        await sequelize.authenticate();
        const rollNo = '2314110757';
        const student = await Student.findOne({
            where: { roll_no: rollNo },
            include: [{ model: User }]
        });

        if (student) {
            console.log(`Student Found:`);
            console.log(`ID: ${student.id}`);
            console.log(`Name: ${student.name}`);
            console.log(`Roll No: ${student.roll_no}`);
            console.log(`User ID: ${student.user_id}`);
            if (student.User) {
                console.log(`Username: ${student.User.username}`);
            }
        } else {
            console.log(`Student with Roll No ${rollNo} NOT found.`);
        }
    } catch (error) {
        console.error('Error checking student:', error);
    } finally {
        await sequelize.close();
    }
}

checkStudent();
