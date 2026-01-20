const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Student, sequelize } = require('../models');

const SECRET_KEY = process.env.JWT_SECRET || 'tagor_secret_key_123';

exports.register = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        // For student registration: username is roll_no
        let { name, roll_no, password, branch, year, is_hostel_resident } = req.body;

        // Basic validation
        if (!roll_no || !password || !name) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const username = roll_no; // Enforce Roll No as Username for students

        // Check if user exists
        const existing = await User.findOne({ where: { username } });
        if (existing) {
            await t.rollback();
            return res.status(400).json({ message: 'User with this Roll No already exists' });
        }

        const password_hash = await bcrypt.hash(password, 10);

        // 1. Create User
        const user = await User.create({
            username,
            password_hash,
            role: 'student'
        }, { transaction: t });

        // 2. Create Student Profile
        await Student.create({
            user_id: user.id,
            name,
            roll_no,
            year: year || 'FE',
            branch: branch || 'General',
            is_hostel_resident: is_hostel_resident || false
        }, { transaction: t });

        await t.commit();

        // 3. Generate Token for Auto-Login
        const token = jwt.sign(
            { id: user.id, role: 'student', username: user.username },
            SECRET_KEY,
            { expiresIn: '1d' }
        );

        res.status(201).json({
            message: 'Registration successful',
            token,
            role: 'student',
            username: user.username
        });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ where: { username } });

        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role, username: user.username },
            SECRET_KEY,
            { expiresIn: '1d' }
        );

        res.json({ token, role: user.role, username: user.username });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
