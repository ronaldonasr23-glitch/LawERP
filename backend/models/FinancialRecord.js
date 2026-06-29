const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FinancialRecord = sequelize.define('FinancialRecord', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true
  },
  caseId: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  totalFees: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  paidAmount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    defaultValue: 0.00,
    validate: {
      min: 0
    }
  },
  remainingAmount: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  paymentStatus: {
    type: DataTypes.ENUM('unpaid', 'partial', 'paid'),
    allowNull: false,
    defaultValue: 'unpaid'
  }
}, {
  hooks: {
    beforeSave: (record) => {
      // Calculate remaining amount programmatically using exact decimal representation via String/Float parsed carefully
      const total = parseFloat(record.totalFees) || 0;
      const paid = parseFloat(record.paidAmount) || 0;
      const remaining = Math.max(0, total - paid);
      
      record.remainingAmount = remaining.toFixed(2);
      
      if (paid >= total) {
        record.paymentStatus = 'paid';
      } else if (paid > 0) {
        record.paymentStatus = 'partial';
      } else {
        record.paymentStatus = 'unpaid';
      }
    }
  }
});

module.exports = FinancialRecord;
