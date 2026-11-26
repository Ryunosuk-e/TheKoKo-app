const express = require('express');
const router = express.Router();
const discoveryController = require('../controllers/discoveryController');
const { authenticate, requireRole } = require('../middleware/auth');

// Intelligent Discovery can be initiated or previewed by Admin
router.get('/topic/:topicId', authenticate, requireRole(['admin']), discoveryController.discoverForTopic);
router.post('/topic/:topicId/queue', authenticate, requireRole(['admin']), discoveryController.queueDiscoveredForTopic);
router.post('/course/:courseId/batch', authenticate, requireRole(['admin']), discoveryController.batchDiscoverForCourse);

module.exports = router;
