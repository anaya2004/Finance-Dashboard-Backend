const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const recordController = require('../controllers/recordController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const createRecordValidation = [
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
  body('type')
    .isIn(['income', 'expense'])
    .withMessage('Type must be income or expense'),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isLength({ max: 50 })
    .withMessage('Category cannot exceed 50 characters'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  validate
];

const updateRecordValidation = [
  body('amount')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),
  body('type')
    .optional()
    .isIn(['income', 'expense'])
    .withMessage('Type must be income or expense'),
  body('category')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Category cannot be empty')
    .isLength({ max: 50 })
    .withMessage('Category cannot exceed 50 characters'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  validate
];

router.use(protect);

router.get('/', authorize('read:records'), recordController.getRecords);
router.get('/deleted', authorize('delete:records'), recordController.getDeletedRecords);
router.get('/:id', authorize('read:records'), recordController.getRecord);

router.post('/', authorize('create:records'), createRecordValidation, recordController.createRecord);
router.put('/:id', authorize('update:records'), updateRecordValidation, recordController.updateRecord);
router.delete('/:id', authorize('delete:records'), recordController.deleteRecord);
router.patch('/:id/restore', authorize('delete:records'), recordController.restoreRecord);

module.exports = router;
