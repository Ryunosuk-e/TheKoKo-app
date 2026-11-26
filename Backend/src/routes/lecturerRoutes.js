const express = require('express');
const router = express.Router();
const lecturerController = require('../controllers/lecturerController');
const { authenticate, requireRole } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// Lecturer-specific routes
router.use(authenticate, requireRole(['lecturer', 'admin']));

router.get('/stats', lecturerController.getLecturerStats);
router.get('/submissions', lecturerController.getLecturerSubmissions);
router.post('/submit', upload.single('file'), lecturerController.submitResource);

module.exports = router;
