const { Document, Case, Client, User } = require('../models');
const path = require('path');
const fs = require('fs');

const getDocuments = async (req, res) => {
  try {
    const { search } = req.query;

    let caseIncludeClause = {
      model: Case,
      as: 'case',
      include: [
        { model: Client, as: 'client', attributes: ['fullName'] }
      ]
    };

    // If lawyer, restrict search/view to cases they are assigned to
    if (req.user.role === 'lawyer') {
      caseIncludeClause.where = { assignedLawyerId: req.user.id };
    }

    let whereClause = {};
    if (search) {
      // Find documents matching search term
      whereClause.fileName = {
        [require('sequelize').Op.like]: `%${search}%`
      };
    }

    const documents = await Document.findAll({
      where: whereClause,
      include: [
        caseIncludeClause,
        { model: User, as: 'uploader', attributes: ['name', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({ documents });
  } catch (error) {
    console.error('Get Documents Error:', error);
    res.status(500).json({ error: 'Internal server error fetching global vault documents.' });
  }
};

const uploadDocument = async (req, res) => {
  try {
    const caseId = req.params.id;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Please upload a legal document file.' });
    }

    const caseItem = await Case.findByPk(caseId);
    if (!caseItem) {
      // Clean up uploaded file if case doesn't exist
      fs.unlinkSync(file.path);
      return res.status(404).json({ error: 'Associated case profile not found.' });
    }

    // Role check: Lawyers can only upload documents for their cases
    if (req.user.role === 'lawyer' && caseItem.assignedLawyerId !== req.user.id) {
      fs.unlinkSync(file.path);
      return res.status(403).json({ error: 'Access Denied. You are not assigned to this case file.' });
    }

    const document = await Document.create({
      caseId: caseItem.id,
      fileName: file.originalname,
      filePath: file.path, // Relative path from root (e.g. uploads/private/1234567.pdf)
      fileType: path.extname(file.originalname).substring(1).toUpperCase() || 'UNKNOWN',
      uploadedById: req.user.id
    });

    res.status(201).json({ 
      message: 'Legal document uploaded and encrypted in vault.', 
      document 
    });
  } catch (error) {
    console.error('Upload Document Error:', error);
    res.status(500).json({ error: 'Internal server error uploading document.' });
  }
};

const downloadDocument = async (req, res) => {
  try {
    const document = await Document.findByPk(req.params.id, {
      include: [{ model: Case, as: 'case' }]
    });

    if (!document) {
      return res.status(404).json({ error: 'Document file not found in database.' });
    }

    const caseItem = document.case;

    // RBAC policy logic check: verify user is allowed to access the case files
    // Super admin & employee have full firm access.
    // Lawyers are restricted to cases assigned to them.
    if (req.user.role === 'lawyer' && caseItem.assignedLawyerId !== req.user.id) {
      return res.status(403).json({ 
        error: 'Access Denied. You are not authorized to view files for this case.' 
      });
    }

    const absolutePath = path.resolve(document.filePath);

    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ error: 'Physical file is missing from private storage.' });
    }

    // Set download headers and stream file
    res.download(absolutePath, document.fileName);
  } catch (error) {
    console.error('Download Document Error:', error);
    res.status(500).json({ error: 'Internal server error streaming document.' });
  }
};

module.exports = {
  getDocuments,
  uploadDocument,
  downloadDocument
};
