const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Hearing = sequelize.define('Hearing', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  caseId: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  hearingDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  judgeDecision: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  nextHearingDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  isNotified: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
});

module.exports = Hearing;
