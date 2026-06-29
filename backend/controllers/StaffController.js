const { User } = require('../models');

const getStaffList = async (req, res) => {
  try {
    const staff = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'createdAt'],
      order: [['role', 'ASC'], ['name', 'ASC']]
    });

    res.json({ staff });
  } catch (error) {
    console.error('Get Staff List Error:', error);
    res.status(500).json({ error: 'Internal server error fetching team members.' });
  }
};

const createStaff = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Please provide name, email, password, and assign a role.' });
    }

    if (!['admin', 'lawyer', 'employee'].includes(role)) {
      return res.status(400).json({ error: 'Invalid system role.' });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'A staff member with this email already exists.' });
    }

    const staff = await User.create({
      name,
      email,
      password,
      role
    });

    res.status(201).json({
      message: 'Staff member registered successfully.',
      staff: {
        id: staff.id,
        name: staff.name,
        email: staff.email,
        role: staff.role
      }
    });
  } catch (error) {
    console.error('Create Staff Error:', error);
    res.status(500).json({ error: 'Internal server error registering staff member.' });
  }
};

const updateStaffRole = async (req, res) => {
  try {
    const { role } = req.body;
    const { id } = req.params;

    if (!['admin', 'lawyer', 'employee'].includes(role)) {
      return res.status(400).json({ error: 'Invalid system role.' });
    }

    const staff = await User.findByPk(id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found.' });
    }

    // Prevent removing own admin role
    if (staff.id === req.user.id && role !== 'admin') {
      return res.status(400).json({ error: 'You cannot change your own Administrator role.' });
    }

    await staff.update({ role });

    res.json({
      message: 'Staff role updated successfully.',
      staff: {
        id: staff.id,
        name: staff.name,
        email: staff.email,
        role: staff.role
      }
    });
  } catch (error) {
    console.error('Update Staff Role Error:', error);
    res.status(500).json({ error: 'Internal server error updating staff role.' });
  }
};

const deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;

    const staff = await User.findByPk(id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found.' });
    }

    if (staff.id === req.user.id) {
      return res.status(400).json({ error: 'You cannot delete your own active administrator session.' });
    }

    await staff.destroy();
    res.json({ message: 'Staff member removed successfully.' });
  } catch (error) {
    console.error('Delete Staff Error:', error);
    res.status(500).json({ error: 'Internal server error deleting staff member.' });
  }
};

module.exports = {
  getStaffList,
  createStaff,
  updateStaffRole,
  deleteStaff
};
