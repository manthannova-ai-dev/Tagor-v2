const { sequelize, Student, User } = require('./src/models');

async function fixLink() {
    try {
        await sequelize.authenticate();
        
        const student = await Student.findOne({ where: { roll_no: '2314110757' } });
        const user = await User.findOne({ where: { username: '2314110757' } });

        if (student && user) {
            console.log(`Linking Student ${student.name} (ID: ${student.id}) to User ${user.username} (ID: ${user.id})...`);
            student.user_id = user.id;
            await student.save();
            console.log('Successfully linked!');
        } else {
            console.log('Could not find student or user.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
    }
}

fixLink();
