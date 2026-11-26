const express = require('express');
const router = express.Router();
const universityController = require('../controllers/universityController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', universityController.getAllUniversities);
router.get('/:id', universityController.getUniversityById);

// Admin-only management
router.post('/', authenticate, requireRole(['admin']), universityController.createUniversity);
router.put('/:id', authenticate, requireRole(['admin']), universityController.updateUniversity);
router.post('/:id/departments', authenticate, requireRole(['admin']), universityController.addDepartment);

module.exports = router;
