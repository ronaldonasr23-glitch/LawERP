const { Client, Case } = require('../models');
const { Op } = require('sequelize');

const getClients = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = {};

    if (search) {
      whereClause = {
        [Op.or]: [
          { fullName: { [Op.like]: `%${search}%` } },
          { nationalId: { [Op.like]: `%${search}%` } },
          { phoneNumber: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } }
        ]
      };
    }

    const { count, rows } = await Client.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['fullName', 'ASC']]
    });

    res.json({
      clients: rows,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      totalClients: count
    });
  } catch (error) {
    console.error('Get Clients Error:', error);
    res.status(500).json({ error: 'Internal server error fetching clients.' });
  }
};

const getClientById = async (req, res) => {
  try {
    const client = await Client.findByPk(req.params.id, {
      include: [
        {
          model: Case,
          as: 'cases',
          order: [['createdAt', 'DESC']]
        }
      ]
    });

    if (!client) {
      return res.status(404).json({ error: 'Client profile not found.' });
    }

    res.json({ client });
  } catch (error) {
    console.error('Get Client By Id Error:', error);
    res.status(500).json({ error: 'Internal server error retrieving client details.' });
  }
};

const createClient = async (req, res) => {
  try {
    const { fullName, nationalId, phoneNumber, email, address } = req.body;

    if (!fullName || !phoneNumber) {
      return res.status(400).json({ error: 'Full name and phone number are required.' });
    }

    if (nationalId) {
      const existing = await Client.findOne({ where: { nationalId } });
      if (existing) {
        return res.status(400).json({ error: 'A client with this National ID already exists.' });
      }
    }

    const client = await Client.create({
      fullName,
      nationalId,
      phoneNumber,
      email,
      address
    });

    res.status(201).json({ message: 'Client registered successfully.', client });
  } catch (error) {
    console.error('Create Client Error:', error);
    res.status(500).json({ error: 'Internal server error creating client.' });
  }
};

const updateClient = async (req, res) => {
  try {
    const { fullName, nationalId, phoneNumber, email, address } = req.body;
    const client = await Client.findByPk(req.params.id);

    if (!client) {
      return res.status(404).json({ error: 'Client profile not found.' });
    }

    if (nationalId && nationalId !== client.nationalId) {
      const existing = await Client.findOne({ where: { nationalId } });
      if (existing) {
        return res.status(400).json({ error: 'A client with this National ID already exists.' });
      }
    }

    await client.update({
      fullName,
      nationalId,
      phoneNumber,
      email,
      address
    });

    res.json({ message: 'Client details updated successfully.', client });
  } catch (error) {
    console.error('Update Client Error:', error);
    res.status(500).json({ error: 'Internal server error updating client.' });
  }
};

const deleteClient = async (req, res) => {
  try {
    const client = await Client.findByPk(req.params.id);
    if (!client) {
      return res.status(404).json({ error: 'Client profile not found.' });
    }

    // Soft delete
    await client.destroy();
    res.json({ message: 'Client profile disabled (soft deleted) successfully.' });
  } catch (error) {
    console.error('Delete Client Error:', error);
    res.status(500).json({ error: 'Internal server error deleting client.' });
  }
};

module.exports = {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient
};
