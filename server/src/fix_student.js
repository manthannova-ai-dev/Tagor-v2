const { User, Student, sequelize } = require('./models');

async function fix() {
    try {
        const user = await User.findOne({ where: { username: 'student1' } });
        if (!user) {
            console.log('User student1 not found!');
            return;
        }

        let student = await Student.findOne({ where: { roll_no: 'RN-1001' } });
        if (student) {
            console.log('Found existing student by Roll No. Updating user_id...');
            student.user_id = user.id;
            await student.save();
            console.log('Linked User', user.id, 'to Student', student.id);
        } else {
            console.log('Creating Student record...');
            await Student.create({
                user_id: user.id,
                name: 'Alice Wonder',
                roll_no: 'RN-1001',
                year: 'SE',
                branch: 'CSE',
                is_hostel_resident: true
            });
            console.log('Student record created successfully.');
        }
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

fix();
