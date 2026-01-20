const sequelize = require('../config/database');
const User = require('./User');
const Student = require('./Student');
const AttendanceSession = require('./AttendanceSession');
const AttendanceRecord = require('./AttendanceRecord');
const Book = require('./Book');
const LibraryTransaction = require('./LibraryTransaction');
const RegistrationRequest = require('./RegistrationRequest');
const RegistrationCode = require('./RegistrationCode');

// User & Student
User.hasOne(Student, { foreignKey: 'user_id' });
Student.belongsTo(User, { foreignKey: 'user_id' });

// Attendance
User.hasMany(AttendanceSession, { foreignKey: 'creator_id' }); // Teachers create sessions
AttendanceSession.belongsTo(User, { foreignKey: 'creator_id', as: 'creator' });

AttendanceSession.hasMany(AttendanceRecord, { foreignKey: 'session_id' });
AttendanceRecord.belongsTo(AttendanceSession, { foreignKey: 'session_id' });

Student.hasMany(AttendanceRecord, { foreignKey: 'student_id' });
AttendanceRecord.belongsTo(Student, { foreignKey: 'student_id' });

// Library
Book.hasMany(LibraryTransaction, { foreignKey: 'book_id' });
LibraryTransaction.belongsTo(Book, { foreignKey: 'book_id' });

Student.hasMany(LibraryTransaction, { foreignKey: 'student_id' });
LibraryTransaction.belongsTo(Student, { foreignKey: 'student_id' });

module.exports = {
    sequelize,
    User,
    Student,
    AttendanceSession,
    AttendanceRecord,
    Book,
    LibraryTransaction,
    RegistrationRequest,
    RegistrationCode
};
