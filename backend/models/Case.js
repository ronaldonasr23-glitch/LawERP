const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Case = sequelize.define('Case', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  caseNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  courtName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  caseType: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('open', 'postponed', 'closed'),
    allowNull: false,
    defaultValue: 'open'
  },
  clientId: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  assignedLawyerId: {
    type: DataTypes.BIGINT,
    allowNull: true
  }
}, {
  paranoid: true // enables soft deletes (deleted_at)
});

module.exports = Case;
