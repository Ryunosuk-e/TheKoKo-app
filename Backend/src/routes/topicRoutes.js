const express = require('express');
const router = express.Router();
const topicController = require('../controllers/topicController');
const { optionalAuth, authenticate, requireRole } = require('../middleware/auth');

router.get('/:id', optionalAuth, topicController.getTopicById);

// Admin-only management
router.post('/', authenticate, requireRole(['admin']), topicController.createTopic);
router.put('/:id', authenticate, requireRole(['admin']), topicController.updateTopic);

module.exports = router;
