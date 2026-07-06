const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const IssueRecord = sequelize.define(
  'IssueRecord',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    quantityIssued: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    issueDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    returnDate: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: null,
    },
    status: {
      type: DataTypes.ENUM('Issued', 'Returned'),
      defaultValue: 'Issued',
    },
    purpose: {
      type: DataTypes.STRING,
      defaultValue: 'Maintenance and support work',
    },
  },
  {
    tableName: 'issue_records',
    timestamps: true,
  }
);

module.exports = IssueRecord;
