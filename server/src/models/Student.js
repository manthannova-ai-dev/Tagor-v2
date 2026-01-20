const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Student = sequelize.define('Student', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    roll_no: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    year: {
        type: DataTypes.STRING, // e.g., "FE", "SE", "TE", "BE"
        allowNull: false
    },
    branch: {
        type: DataTypes.STRING, // e.g., "CSE", "ENTC"
        allowNull: false
    },
    is_hostel_resident: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
});

module.exports = Student;
