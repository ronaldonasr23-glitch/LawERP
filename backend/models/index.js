const sequelize = require('../config/database');
const User = require('./User');
const Client = require('./Client');
const Case = require('./Case');
const Hearing = require('./Hearing');
const FinancialRecord = require('./FinancialRecord');
const Expense = require('./Expense');
const Document = require('./Document');

// Associations

// Client <-> Case
Client.hasMany(Case, { foreignKey: 'clientId', as: 'cases', onDelete: 'CASCADE' });
Case.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

// User (Lawyer) <-> Case
User.hasMany(Case, { foreignKey: 'assignedLawyerId', as: 'assignedCases', onDelete: 'SET NULL' });
Case.belongsTo(User, { foreignKey: 'assignedLawyerId', as: 'assignedLawyer' });

// Case <-> Hearing
Case.hasMany(Hearing, { foreignKey: 'caseId', as: 'hearings', onDelete: 'CASCADE' });
Hearing.belongsTo(Case, { foreignKey: 'caseId', as: 'case' });

// Case <-> FinancialRecord
Case.hasOne(FinancialRecord, { foreignKey: 'caseId', as: 'financialRecord', onDelete: 'CASCADE' });
FinancialRecord.belongsTo(Case, { foreignKey: 'caseId', as: 'case' });

// Case <-> Document
Case.hasMany(Document, { foreignKey: 'caseId', as: 'documents', onDelete: 'CASCADE' });
Document.belongsTo(Case, { foreignKey: 'caseId', as: 'case' });

// User (Uploader) <-> Document
User.hasMany(Document, { foreignKey: 'uploadedById', as: 'uploadedDocuments' });
Document.belongsTo(User, { foreignKey: 'uploadedById', as: 'uploader' });

// User (Logger) <-> Expense
User.hasMany(Expense, { foreignKey: 'loggedById', as: 'loggedExpenses' });
Expense.belongsTo(User, { foreignKey: 'loggedById', as: 'logger' });

module.exports = {
  sequelize,
  User,
  Client,
  Case,
  Hearing,
  FinancialRecord,
  Expense,
  Document
};
