const { User, Student, Book, sequelize } = require('../models');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const jwt = require('jsonwebtoken');

exports.getStudents = async (req, res) => {
    try {
        const { roll_no, branch, year } = req.query;
        const whereClause = {};

        if (roll_no) whereClause.roll_no = { [Op.like]: `%${roll_no}%` }; // Partial Match
        if (branch) whereClause.branch = branch;
        if (year) whereClause.year = year;

        const students = await Student.findAll({
            where: whereClause,
            order: [['roll_no', 'ASC']]
        });

        res.json(students);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.bulkImportStudents = async (req, res) => {
    try {
        await processStudentsImport(req.body, res);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.bulkImportBooks = async (req, res) => {
    try {
        const booksData = req.body; // Expects Array of { title, author, isbn }
        await processBooksImport(booksData, res);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- Helper Functions for Import Logic ---

async function processStudentsImport(studentsData, res) {
    if (!Array.isArray(studentsData)) {
        return res.status(400).json({ message: 'Input must be an array' });
    }

    const t = await sequelize.transaction();
    try {
        const password_hash = await bcrypt.hash('default123', 10);
        let createdCount = 0;

        for (const data of studentsData) {
            // Excel headers might be capitalized, normalize keys if needed or rely on template
            // Assuming keys: name, roll_no, year, branch, is_hostel
            if (!data.roll_no || !data.name) continue; // Skip bad rows

            const [user, created] = await User.findOrCreate({
                where: { username: String(data.roll_no) },
                defaults: { password_hash, role: 'student' },
                transaction: t
            });

            if (created) {
                await Student.create({
                    user_id: user.id,
                    name: data.name,
                    roll_no: String(data.roll_no),
                    year: data.year || 'N/A',
                    branch: data.branch || 'N/A',
                    is_hostel_resident: data.is_hostel === true || data.is_hostel === 'true' || data.is_hostel === 'yes'
                }, { transaction: t });
                createdCount++;
            }
        }
        await t.commit();
        res.json({ message: `Successfully imported ${createdCount} students` });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
}

async function processBooksImport(booksData, res) {
    if (!Array.isArray(booksData)) {
        return res.status(400).json({ message: 'Input must be an array' });
    }
    const books = await Book.bulkCreate(booksData.map(b => ({
        title: b.title,
        author: b.author,
        isbn: String(b.isbn),
        status: 'available'
    })), { ignoreDuplicates: true });
    res.json({ message: `Imported ${books.length} books` });
}

// --- File Upload Handler ---
const xlsx = require('xlsx');

exports.uploadData = async (req, res) => {
    try {
        const { type } = req.params; // 'students' or 'books'

        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Convert to JSON
        const jsonData = xlsx.utils.sheet_to_json(worksheet);

        if (type === 'students') {
            await processStudentsImport(jsonData, res);
        } else if (type === 'books') {
            await processBooksImport(jsonData, res);
        } else {
            res.status(400).json({ message: 'Invalid import type' });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'File processing failed: ' + error.message });
    }
};

exports.promoteStudents = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        // Promote Logic: Order is important (Update Seniors first to avoid collision if simplified, though distinct values here prevent it)

        // 1. BE -> Graduated
        await Student.update(
            { year: 'Graduated' },
            { where: { year: 'BE' }, transaction: t }
        );

        // 2. TE -> BE
        await Student.update(
            { year: 'BE' },
            { where: { year: 'TE' }, transaction: t }
        );

        // 3. SE -> TE
        await Student.update(
            { year: 'TE' },
            { where: { year: 'SE' }, transaction: t }
        );

        // 4. FE -> SE
        await Student.update(
            { year: 'SE' },
            { where: { year: 'FE' }, transaction: t }
        );

        await t.commit();
        res.json({ message: 'Academic Year Promotion Successful!' });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
};

// ===== USER MANAGEMENT FEATURES =====

// Get all users
exports.getAllUsers = async (req, res) => {
    try {
        const { role } = req.query;
        const whereClause = {};
        if (role) whereClause.role = role;

        const users = await User.findAll({
            where: whereClause,
            attributes: ['id', 'username', 'role', 'createdAt', 'updatedAt'],
            order: [['createdAt', 'DESC']],
            include: [{
                model: Student,
                required: false,
                attributes: ['name', 'roll_no', 'year', 'branch']
            }]
        });

        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Create new user
exports.createUser = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { username, password, role, studentInfo } = req.body;

        // Validate input
        if (!username || !password || !role) {
            return res.status(400).json({ message: 'Username, password, and role are required' });
        }

        if (!['admin', 'teacher', 'student'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        // Check if username already exists
        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) {
            return res.status(400).json({ message: 'Username already exists' });
        }

        // Hash password
        const password_hash = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            username,
            password_hash,
            role
        }, { transaction: t });

        // If student, create student profile
        if (role === 'student' && studentInfo) {
            await Student.create({
                user_id: user.id,
                name: studentInfo.name || username,
                roll_no: studentInfo.roll_no || username,
                year: studentInfo.year || 'FE',
                branch: studentInfo.branch || 'N/A',
                is_hostel_resident: studentInfo.is_hostel_resident || false
            }, { transaction: t });
        }

        await t.commit();
        res.status(201).json({ 
            message: 'User created successfully',
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
};

// Update user
exports.updateUser = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const { username, role, studentInfo } = req.body;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update user fields
        if (username) user.username = username;
        if (role && ['admin', 'teacher', 'student'].includes(role)) {
            user.role = role;
        }

        await user.save({ transaction: t });

        // Update student profile if exists
        if (role === 'student' && studentInfo) {
            const student = await Student.findOne({ where: { user_id: id } });
            if (student) {
                await student.update(studentInfo, { transaction: t });
            } else {
                // Create profile if doesn't exist
                await Student.create({
                    user_id: id,
                    name: studentInfo.name || username,
                    roll_no: studentInfo.roll_no || username,
                    year: studentInfo.year || 'FE',
                    branch: studentInfo.branch || 'N/A',
                    is_hostel_resident: studentInfo.is_hostel_resident || false
                }, { transaction: t });
            }
        }

        await t.commit();
        res.json({ message: 'User updated successfully' });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
};

// Delete user
exports.deleteUser = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Don't allow deleting yourself (optional safeguard)
        const token = req.headers.authorization?.split(' ')[1];
        const decoded = jwt.decode(token);
        if (decoded && decoded.userId === parseInt(id)) {
            return res.status(400).json({ message: 'Cannot delete your own account' });
        }

        // Delete associated student profile if exists
        await Student.destroy({ where: { user_id: id }, transaction: t });

        // Delete user
        await user.destroy({ transaction: t });

        await t.commit();
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
};

// Reset user password
exports.resetUserPassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { newPassword } = req.body;

        if (!newPassword) {
            return res.status(400).json({ message: 'New password is required' });
        }

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Hash new password
        const password_hash = await bcrypt.hash(newPassword, 10);
        user.password_hash = password_hash;
        await user.save();

        res.json({ message: 'Password reset successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Bulk user import from Excel
exports.bulkImportUsers = async (req, res) => {
    if (!Array.isArray(req.body)) {
        return res.status(400).json({ message: 'Input must be an array' });
    }

    const t = await sequelize.transaction();
    try {
        const usersData = req.body;
        let createdCount = 0;

        for (const data of usersData) {
            if (!data.username || !data.role) continue; // Skip invalid rows

            const password_hash = await bcrypt.hash(data.password || 'default123', 10);

            const [user, created] = await User.findOrCreate({
                where: { username: String(data.username) },
                defaults: { 
                    password_hash, 
                    role: data.role || 'student' 
                },
                transaction: t
            });

            if (created && data.role === 'student') {
                await Student.create({
                    user_id: user.id,
                    name: data.name || data.username,
                    roll_no: data.roll_no || data.username,
                    year: data.year || 'FE',
                    branch: data.branch || 'N/A',
                    is_hostel_resident: data.is_hostel === true || data.is_hostel === 'true'
                }, { transaction: t });
            }

            if (created) createdCount++;
        }

        await t.commit();
        res.json({ message: `Successfully imported ${createdCount} users` });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
};
