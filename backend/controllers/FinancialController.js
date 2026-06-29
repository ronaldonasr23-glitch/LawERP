const { FinancialRecord, Case, Client } = require('../models');

const getFinancialOverview = async (req, res) => {
  try {
    const records = await FinancialRecord.findAll({
      include: [
        {
          model: Case,
          as: 'case',
          attributes: ['caseNumber', 'title'],
          include: [{ model: Client, as: 'client', attributes: ['fullName'] }]
        }
      ]
    });

    let totalInvoiced = 0;
    let totalCollected = 0;
    let totalReceivables = 0;
    let paidCount = 0;
    let partialCount = 0;
    let unpaidCount = 0;

    records.forEach(rec => {
      const total = parseFloat(rec.totalFees) || 0;
      const paid = parseFloat(rec.paidAmount) || 0;
      const remaining = parseFloat(rec.remainingAmount) || 0;

      totalInvoiced += total;
      totalCollected += paid;
      totalReceivables += remaining;

      if (rec.paymentStatus === 'paid') paidCount++;
      else if (rec.paymentStatus === 'partial') partialCount++;
      else unpaidCount++;
    });

    res.json({
      summary: {
        totalInvoiced: totalInvoiced.toFixed(2),
        totalCollected: totalCollected.toFixed(2),
        totalReceivables: totalReceivables.toFixed(2),
        collectionRate: totalInvoiced > 0 ? ((totalCollected / totalInvoiced) * 100).toFixed(1) : '0.0',
        metrics: {
          paidCount,
          partialCount,
          unpaidCount,
          totalLedgers: records.length
        }
      },
      records
    });
  } catch (error) {
    console.error('Get Financial Overview Error:', error);
    res.status(500).json({ error: 'Internal server error compiling financial metrics.' });
  }
};

const recordPayment = async (req, res) => {
  try {
    const { amount } = req.body;
    const caseId = req.params.id;

    if (!amount || parseFloat(amount) <= 0) {
      return res.status(400).json({ error: 'Installment amount must be greater than zero.' });
    }

    const financialRecord = await FinancialRecord.findOne({
      where: { caseId },
      include: [{ model: Case, as: 'case' }]
    });

    if (!financialRecord) {
      return res.status(404).json({ error: 'Ledger account for this case file not found.' });
    }

    // Role check: Lawyers cannot collect payments (Only Admin or Employees)
    if (req.user.role === 'lawyer') {
      return res.status(403).json({ error: 'Access Denied. Lawyers are not authorized to log payments.' });
    }

    const paymentAmount = parseFloat(amount);
    const total = parseFloat(financialRecord.totalFees);
    const currentPaid = parseFloat(financialRecord.paidAmount);

    if (currentPaid + paymentAmount > total) {
      return res.status(400).json({ 
        error: `Invalid Payment. Added amount exceeds remaining balance. Max allowed: ${(total - currentPaid).toFixed(2)}` 
      });
    }

    // Update paidAmount. The beforeSave hook in FinancialRecord model recalculates remainingAmount and paymentStatus
    financialRecord.paidAmount = (currentPaid + paymentAmount).toFixed(2);
    await financialRecord.save();

    res.json({ 
      message: 'Payment installment logged successfully.', 
      financialRecord 
    });
  } catch (error) {
    console.error('Record Payment Error:', error);
    res.status(500).json({ error: 'Internal server error recording payment.' });
  }
};

module.exports = {
  getFinancialOverview,
  recordPayment
};
