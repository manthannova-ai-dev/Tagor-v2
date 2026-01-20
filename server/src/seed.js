const { sequelize, User, Student, Book } = require('./models');
const bcrypt = require('bcryptjs');

async function seed() {
    await sequelize.sync({ force: true });

    const password_hash = await bcrypt.hash('password123', 10);

    // Admin
    await User.create({ username: 'admin', password_hash, role: 'admin' });

    // Teacher
    await User.create({ username: 'teacher1', password_hash, role: 'teacher' });

    // Student
    const studentUser = await User.create({ username: 'student1', password_hash, role: 'student' });
    await Student.create({
        user_id: studentUser.id,
        name: 'Alice Wonder',
        roll_no: 'RN-1001',
        year: 'SE',
        branch: 'CSE',
        is_hostel_resident: true
    });

    // Books
    await Book.create({ title: 'Introduction to Algorithms', author: 'Cormen', isbn: '9780262033848', status: 'available' });
    await Book.create({ title: 'Clean Code', author: 'Robert Martin', isbn: '9780132350884', status: 'available' });

    console.log('Database seeded!');
    process.exit();
}

seed();
