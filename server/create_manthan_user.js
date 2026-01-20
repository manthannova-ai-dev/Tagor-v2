const { sequelize, User, Student } = require('./src/models');
const bcrypt = require('bcryptjs');

async function createManthanUser() {
    try {
        // 1. Find the student
        const student = await Student.findOne({ 
            where: { roll_no: '2314110757' } 
        });

        if (!student) {
            console.log("Student Manthan not found!");
            return;
        }

        console.log(`Found Student: ${student.name} (ID: ${student.id})`);

        // 2. Check if user already exists (just in case)
        let user = await User.findOne({ where: { username: 'manthan' } });
        
        if (user) {
            console.log("User 'manthan' already exists. Updating password...");
            const password_hash = await bcrypt.hash('password123', 10);
            user.password_hash = password_hash;
            await user.save();
        } else {
            console.log("Creating new User 'manthan'...");
            const password_hash = await bcrypt.hash('password123', 10);
            user = await User.create({
                username: 'manthan',
                password_hash: password_hash,
                role: 'student'
            });
        }

        // 3. Link Student to User
        student.user_id = user.id;
        await student.save();

        console.log("------------------------------------------------");
        console.log("User Created/Updated Successfully!");
        console.log("Username: manthan");
        console.log("Password: password123");
        console.log("Linked to Student: " + student.name);
        console.log("------------------------------------------------");

    } catch (error) {
        console.error("Error:", error);
    }
}

createManthanUser();
