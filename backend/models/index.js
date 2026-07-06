const { sequelize } = require('../config/db');
const Mechanic = require('./Mechanic');
const Tool = require('./Tool');
const IssueRecord = require('./IssueRecord');

// A Tool can appear in many issue records
Tool.hasMany(IssueRecord, { foreignKey: 'toolId', as: 'issues' });
IssueRecord.belongsTo(Tool, { foreignKey: 'toolId', as: 'tool' });

// A Mechanic can have many issue records
Mechanic.hasMany(IssueRecord, { foreignKey: 'mechanicId', as: 'issues' });
IssueRecord.belongsTo(Mechanic, { foreignKey: 'mechanicId', as: 'mechanic' });

module.exports = { sequelize, Mechanic, Tool, IssueRecord };
