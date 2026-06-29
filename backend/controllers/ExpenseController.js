const { Expense, User } = require('../models');

const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.findAll({
      include: [{ model: User, as: 'logger', attributes: ['name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });

    const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

    res.json({
      summary: {
        totalExpenses: totalExpenses.toFixed(2),
        count: expenses.length
      },
      expenses
    });
  } catch (error) {
    console.error('Get Expenses Error:', error);
    res.status(500).json({ error: 'Internal server error fetching administrative expenses.' });
  }
};

const createExpense = async (req, res) => {
  try {
    const { title, amount, category } = req.body;

    if (!title || !amount || !category) {
      return res.status(400).json({ error: 'Please provide expense title, amount, and category.' });
    }

    const expAmount = parseFloat(amount);
    if (isNaN(expAmount) || expAmount <= 0) {
      return res.status(400).json({ error: 'Expense amount must be a number greater than zero.' });
    }

    const expense = await Expense.create({
      title,
      amount: expAmount.toFixed(2),
      category,
      loggedById: req.user.id
    });

    res.status(201).json({ 
      message: 'Administrative expense logged successfully.', 
      expense 
    });
  } catch (error) {
    console.error('Create Expense Error:', error);
    res.status(500).json({ error: 'Internal server error logging expense.' });
  }
};

module.exports = {
  getExpenses,
  createExpense
};
