const { Case, Client, User, Hearing, FinancialRecord, Document } = require('../models');
const { Op } = require('sequelize');

const getCases = async (req, res) => {
  try {
    const { status, assignedLawyerId } = req.query;
    
    let whereClause = {};

    if (status) {
      whereClause.status = status;
    }

    // Role-based scoping: Lawyers see only their assigned cases (unless they query specifically or are admin)
    if (req.user.role === 'lawyer') {
      whereClause.assignedLawyerId = req.user.id;
    } else if (assignedLawyerId) {
      whereClause.assignedLawyerId = assignedLawyerId;
    }

    const cases = await Case.findAll({
      where: whereClause,
      include: [
        { model: Client, as: 'client', attributes: ['fullName', 'phoneNumber'] },
        { model: User, as: 'assignedLawyer', attributes: ['name', 'email'] },
        { model: FinancialRecord, as: 'financialRecord' }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({ cases });
  } catch (error) {
    console.error('Get Cases Error:', error);
    res.status(500).json({ error: 'Internal server error fetching cases.' });
  }
};

const getCaseById = async (req, res) => {
  try {
    const caseItem = await Case.findByPk(req.params.id, {
      include: [
        { model: Client, as: 'client' },
        { model: User, as: 'assignedLawyer', attributes: ['id', 'name', 'email', 'role'] },
        { model: Hearing, as: 'hearings', order: [['hearingDate', 'DESC']] },
        { model: FinancialRecord, as: 'financialRecord' },
        { 
          model: Document, 
          as: 'documents',
          include: [{ model: User, as: 'uploader', attributes: ['name'] }]
        }
      ]
    });

    if (!caseItem) {
      return res.status(404).json({ error: 'Case profile not found.' });
    }

    // Scope check: If lawyer, make sure they are assigned to this case
    if (req.user.role === 'lawyer' && caseItem.assignedLawyerId !== req.user.id) {
      return res.status(403).json({ error: 'Access Denied. You are not assigned to this case file.' });
    }

    res.json({ case: caseItem });
  } catch (error) {
    console.error('Get Case By Id Error:', error);
    res.status(500).json({ error: 'Internal server error retrieving case details.' });
  }
};

const createCase = async (req, res) => {
  try {
    const { caseNumber, title, courtName, caseType, clientId, assignedLawyerId, totalFees = 0.00 } = req.body;

    if (!caseNumber || !title || !courtName || !caseType || !clientId) {
      return res.status(400).json({ error: 'Please provide case number, title, court name, case type, and link a client.' });
    }

    // Check if case number exists
    const existing = await Case.findOne({ where: { caseNumber } });
    if (existing) {
      return res.status(400).json({ error: 'A case with this court reference number already exists.' });
    }

    // Verify Client exists
    const client = await Client.findByPk(clientId);
    if (!client) {
      return res.status(400).json({ error: 'Selected client does not exist.' });
    }

    // Verify Lawyer if assigned
    if (assignedLawyerId) {
      const lawyer = await User.findByPk(assignedLawyerId);
      if (!lawyer || lawyer.role !== 'lawyer') {
        return res.status(400).json({ error: 'Assigned user must be a registered lawyer.' });
      }
    }

    // Create case
    const caseItem = await Case.create({
      caseNumber,
      title,
      courtName,
      caseType,
      clientId,
      assignedLawyerId
    });

    // Automatically initialize financial record
    const fees = parseFloat(totalFees) || 0;
    await FinancialRecord.create({
      caseId: caseItem.id,
      totalFees: fees,
      paidAmount: 0.00,
      remainingAmount: fees,
      paymentStatus: 'unpaid'
    });

    res.status(201).json({ message: 'Case file registered successfully.', case: caseItem });
  } catch (error) {
    console.error('Create Case Error:', error);
    res.status(500).json({ error: 'Internal server error creating case file.' });
  }
};

const updateCase = async (req, res) => {
  try {
    const { title, courtName, caseType, status, assignedLawyerId } = req.body;
    const caseItem = await Case.findByPk(req.params.id);

    if (!caseItem) {
      return res.status(404).json({ error: 'Case profile not found.' });
    }

    // Scope check: If lawyer, they can only update status/details if assigned
    if (req.user.role === 'lawyer' && caseItem.assignedLawyerId !== req.user.id) {
      return res.status(403).json({ error: 'Access Denied. You are not assigned to this case file.' });
    }

    if (assignedLawyerId) {
      const lawyer = await User.findByPk(assignedLawyerId);
      if (!lawyer || lawyer.role !== 'lawyer') {
        return res.status(400).json({ error: 'Assigned user must be a registered lawyer.' });
      }
    }

    await caseItem.update({
      title,
      courtName,
      caseType,
      status,
      assignedLawyerId
    });

    res.json({ message: 'Case file updated successfully.', case: caseItem });
  } catch (error) {
    console.error('Update Case Error:', error);
    res.status(500).json({ error: 'Internal server error updating case.' });
  }
};

const deleteCase = async (req, res) => {
  try {
    const caseItem = await Case.findByPk(req.params.id);
    if (!caseItem) {
      return res.status(404).json({ error: 'Case profile not found.' });
    }

    // Soft delete
    await caseItem.destroy();
    res.json({ message: 'Case profile disabled (soft deleted) successfully.' });
  } catch (error) {
    console.error('Delete Case Error:', error);
    res.status(500).json({ error: 'Internal server error deleting case.' });
  }
};

module.exports = {
  getCases,
  getCaseById,
  createCase,
  updateCase,
  deleteCase
};
