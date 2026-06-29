const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const { authenticate, authorizeRoles } = require('../middleware/auth');

// Import Controllers
const AuthController = require('../controllers/AuthController');
const ClientController = require('../controllers/ClientController');
const CaseController = require('../controllers/CaseController');
const HearingController = require('../controllers/HearingController');
const FinancialController = require('../controllers/FinancialController');
const ExpenseController = require('../controllers/ExpenseController');
const DocumentController = require('../controllers/DocumentController');
const StaffController = require('../controllers/StaffController');

// Multer Upload Setup for Secure, Private Storage
const uploadDir = process.env.UPLOAD_DIR || './uploads/private';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Prefix with timestamp to prevent collisions
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // limit to 10MB
});

/* =========================================================================
   Authentication & Profile Routes
   ========================================================================= */
router.post('/auth/login', AuthController.login);
router.post('/auth/logout', authenticate, (req, res) => {
  // Stateless JWT doesn't need DB revoke for simple setup, clearing on client is enough.
  // We return success.
  res.json({ message: 'Session logged out and cleared.' });
});
router.get('/profile', authenticate, AuthController.getProfile);
router.put('/profile', authenticate, AuthController.updateProfile);

/* =========================================================================
   Client CRM Routes
   ========================================================================= */
// Read: Admin, Employee, Lawyer (Lawyers can view client contact sheets for their cases)
router.get('/clients', authenticate, authorizeRoles('admin', 'employee', 'lawyer'), ClientController.getClients);
router.get('/clients/:id', authenticate, authorizeRoles('admin', 'employee', 'lawyer'), ClientController.getClientById);
// Write: Admin, Employee
router.post('/clients', authenticate, authorizeRoles('admin', 'employee'), ClientController.createClient);
router.put('/clients/:id', authenticate, authorizeRoles('admin', 'employee'), ClientController.updateClient);
// Delete: Admin only
router.delete('/clients/:id', authenticate, authorizeRoles('admin'), ClientController.deleteClient);

/* =========================================================================
   Case Tracking Routes
   ========================================================================= */
// Read: Admin, Employee, Lawyer
router.get('/cases', authenticate, authorizeRoles('admin', 'employee', 'lawyer'), CaseController.getCases);
router.get('/cases/:id', authenticate, authorizeRoles('admin', 'employee', 'lawyer'), CaseController.getCaseById);
// Write: Admin, Employee
router.post('/cases', authenticate, authorizeRoles('admin', 'employee'), CaseController.createCase);
router.put('/cases/:id', authenticate, authorizeRoles('admin', 'employee', 'lawyer'), CaseController.updateCase);
// Delete: Admin only
router.delete('/cases/:id', authenticate, authorizeRoles('admin'), CaseController.deleteCase);

/* =========================================================================
   Hearing Timeline Routes
   ========================================================================= */
// Read: Admin, Employee, Lawyer
router.get('/hearings', authenticate, authorizeRoles('admin', 'employee', 'lawyer'), HearingController.getHearings);
// Write: Admin, Lawyer (Lawyers schedule court sessions and write decisions)
router.post('/hearings', authenticate, authorizeRoles('admin', 'lawyer'), HearingController.createHearing);
router.put('/hearings/:id/decision', authenticate, authorizeRoles('admin', 'lawyer'), HearingController.updateHearingDecision);

/* =========================================================================
   Financials & Invoice Ledger Routes
   ========================================================================= */
// Read overview: Admin only
router.get('/financials', authenticate, authorizeRoles('admin'), FinancialController.getFinancialOverview);
// Write payment: Admin, Employee
router.post('/cases/:id/payments', authenticate, authorizeRoles('admin', 'employee'), FinancialController.recordPayment);

/* =========================================================================
   Expense Tracker Routes
   ========================================================================= */
// Read: Admin, Employee
router.get('/expenses', authenticate, authorizeRoles('admin', 'employee'), ExpenseController.getExpenses);
// Write: Admin, Employee, Lawyer (Lawyers can log court transportation, admin logs rent)
router.post('/expenses', authenticate, authorizeRoles('admin', 'employee', 'lawyer'), ExpenseController.createExpense);

/* =========================================================================
   Secure Documents / Vault Routes
   ========================================================================= */
// Global Search Vault: Admin, Employee, Lawyer
router.get('/documents', authenticate, authorizeRoles('admin', 'employee', 'lawyer'), DocumentController.getDocuments);
// Upload file to Case: Admin, Employee, Lawyer (assigned)
router.post('/cases/:id/documents', authenticate, authorizeRoles('admin', 'employee', 'lawyer'), upload.single('file'), DocumentController.uploadDocument);
// Secure stream download: Admin, Employee, Lawyer (assigned)
router.get('/documents/:id/download', authenticate, authorizeRoles('admin', 'employee', 'lawyer'), DocumentController.downloadDocument);

/* =========================================================================
   System Administration (Staff Management) Routes - Admin Only
   ========================================================================= */
router.get('/staff', authenticate, authorizeRoles('admin'), StaffController.getStaffList);
router.post('/staff', authenticate, authorizeRoles('admin'), StaffController.createStaff);
router.put('/staff/:id/role', authenticate, authorizeRoles('admin'), StaffController.updateStaffRole);
router.delete('/staff/:id', authenticate, authorizeRoles('admin'), StaffController.deleteStaff);

module.exports = router;
