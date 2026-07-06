const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Mechanic = sequelize.define(
  'Mechanic',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    mobile: {
      type: DataTypes.STRING(10),
      allowNull: false,
      unique: true,
      validate: {
        is: /^[0-9]{10}$/,
        len: [10, 10],
      },
    },
    password: {
      type: DataTypes.STRING, // stores the hashed password
      allowNull: false,
    },
    level: {
      type: DataTypes.ENUM('Expert', 'Medium', 'New Recruit', 'Trainee'),
      allowNull: false,
    },
    picture: {
      type: DataTypes.STRING,
      defaultValue: '',
    },
  },
  {
    tableName: 'mechanics',
    timestamps: true,
  }
);

module.exports = Mechanic;
