const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/', courseController.getCourses);
router.get('/:id', courseController.getCourseById);

// Admin-only management
router.post('/', authenticate, requireRole(['admin']), courseController.createCourse);
router.post('/:id/outline', authenticate, requireRole(['admin']), courseController.updateCourseOutline);
router.post('/:id/modules', authenticate, requireRole(['admin']), courseController.addModule);

module.exports = router;
