const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AttendanceRecord = sequelize.define('AttendanceRecord', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    session_id: {
        type: DataTypes.UUID,
        allowNull: false
    },
    student_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('present', 'absent', 'late'),
        defaultValue: 'present'
    },
    scan_timestamp: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    location_verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
});

module.exports = AttendanceRecord;
