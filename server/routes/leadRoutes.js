const express = require('express');
const { body } = require('express-validator');
const {
  getDashboardStats,
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  exportLeads,
} = require('../controllers/leadController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

const leadValidation = [
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('status')
    .optional()
    .isIn(['New', 'Contacted', 'Follow-up', 'Qualified', 'Converted', 'Lost'])
    .withMessage('Invalid status'),
];

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/search', getLeads);
router.get('/', getLeads);
router.get('/export', exportLeads);
router.get('/:id', getLeadById);
router.post('/', leadValidation, createLead);
router.put('/:id', leadValidation, updateLead);
router.delete('/:id', deleteLead);

module.exports = router;
