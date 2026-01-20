const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RegistrationCode = sequelize.define('RegistrationCode', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    role: {
        type: DataTypes.ENUM('student', 'teacher'),
        allowNull: false
    },
    is_used: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    used_by: {
        type: DataTypes.STRING,
        allowNull: true
    },
    expires_at: {
        type: DataTypes.DATE,
        allowNull: true
    },
    created_by: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    batch: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: 'registration_codes',
    timestamps: true
});

module.exports = RegistrationCode;
