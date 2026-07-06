const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Tool = sequelize.define(
  'Tool',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING, // Tools Title
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING, // Screwdriver, Wrench, Plier, Hammer, etc
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
    inventoryNumber: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    totalQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    availableQuantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
  },
  {
    tableName: 'tools',
    timestamps: true,
  }
);

module.exports = Tool;
