const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AttendanceSession = sequelize.define('AttendanceSession', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    // creator_id (Teacher ID) via association
    session_type: {
        type: DataTypes.ENUM('lecture', 'lab', 'hostel', 'bus'),
        allowNull: false
    },
    device_id: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null
    },
    topic: {
        type: DataTypes.STRING, // For lectures
        allowNull: true
    },
    location_lat: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    location_lng: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    radius_meters: {
        type: DataTypes.INTEGER,
        defaultValue: 50
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
});

module.exports = AttendanceSession;
