const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LibraryTransaction = sequelize.define('LibraryTransaction', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    // book_id via association
    // student_id via association
    issue_date: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    due_date: {
        type: DataTypes.DATE,
        allowNull: false
    },
    return_date: {
        type: DataTypes.DATE,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('issued', 'returned', 'overdue'),
        defaultValue: 'issued'
    }
});

module.exports = LibraryTransaction;
