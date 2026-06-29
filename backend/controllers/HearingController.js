const { Hearing, Case, Client, User } = require('../models');
const { Op } = require('sequelize');

const getHearings = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let whereClause = {};

    if (startDate && endDate) {
      whereClause.hearingDate = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    // Role-based scoping: Lawyers see hearings for their cases only
    let caseIncludeClause = {
      model: Case,
      as: 'case',
      include: [
        { model: Client, as: 'client', attributes: ['fullName'] },
        { model: User, as: 'assignedLawyer', attributes: ['name'] }
      ]
    };

    if (req.user.role === 'lawyer') {
      caseIncludeClause.where = { assignedLawyerId: req.user.id };
    }

    const hearings = await Hearing.findAll({
      where: whereClause,
      include: [caseIncludeClause],
      order: [['hearingDate', 'ASC']]
    });

    res.json({ hearings });
  } catch (error) {
    console.error('Get Hearings Error:', error);
    res.status(500).json({ error: 'Internal server error fetching hearings.' });
  }
};

const createHearing = async (req, res) => {
  try {
    const { caseId, hearingDate, notes } = req.body;

    if (!caseId || !hearingDate) {
      return res.status(400).json({ error: 'Case selection and hearing date are required.' });
    }

    // Verify case exists
    const caseItem = await Case.findByPk(caseId);
    if (!caseItem) {
      return res.status(404).json({ error: 'Selected case profile not found.' });
    }

    // Role check: Lawyers can schedule hearings only for their cases
    if (req.user.role === 'lawyer' && caseItem.assignedLawyerId !== req.user.id) {
      return res.status(403).json({ error: 'Access Denied. You are not assigned to this case file.' });
    }

    const hearing = await Hearing.create({
      caseId,
      hearingDate,
      notes,
      isNotified: false
    });

    res.status(201).json({ message: 'Hearing scheduled successfully.', hearing });
  } catch (error) {
    console.error('Create Hearing Error:', error);
    res.status(500).json({ error: 'Internal server error scheduling hearing.' });
  }
};

const updateHearingDecision = async (req, res) => {
  try {
    const { judgeDecision, notes, nextHearingDate, updateCaseStatus } = req.body;
    const hearing = await Hearing.findByPk(req.params.id, {
      include: [{ model: Case, as: 'case' }]
    });

    if (!hearing) {
      return res.status(404).json({ error: 'Hearing record not found.' });
    }

    const caseItem = hearing.case;

    // Role check: Lawyers can only log verdicts for their cases
    if (req.user.role === 'lawyer' && caseItem.assignedLawyerId !== req.user.id) {
      return res.status(403).json({ error: 'Access Denied. You are not assigned to this case file.' });
    }

    await hearing.update({
      judgeDecision,
      notes,
      nextHearingDate
    });

    // Auto-update associated case file status if requested (e.g. open -> postponed or closed)
    if (updateCaseStatus && ['open', 'postponed', 'closed'].includes(updateCaseStatus)) {
      await caseItem.update({ status: updateCaseStatus });
    }

    // If nextHearingDate was scheduled, register a new hearing record automatically
    let nextHearing = null;
    if (nextHearingDate) {
      nextHearing = await Hearing.create({
        caseId: caseItem.id,
        hearingDate: nextHearingDate,
        notes: `Automatically scheduled next session after hearing on ${new Date(hearing.hearingDate).toLocaleDateString()}`,
        isNotified: false
      });
    }

    res.json({ 
      message: 'Hearing session updated successfully.', 
      hearing, 
      nextHearingScheduled: nextHearing,
      caseStatus: caseItem.status 
    });
  } catch (error) {
    console.error('Update Hearing Decision Error:', error);
    res.status(500).json({ error: 'Internal server error logging judge decision.' });
  }
};

module.exports = {
  getHearings,
  createHearing,
  updateHearingDecision
};
