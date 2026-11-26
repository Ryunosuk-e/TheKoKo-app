const express = require('express');
const router = express.Router();
const assessmentController = require('../controllers/assessmentController');
const { optionalAuth } = require('../middleware/auth');

router.get('/topic/:topicId', optionalAuth, assessmentController.getTopicAssessment);
router.post('/:id/submit', optionalAuth, assessmentController.submitAssessment);

module.exports = router;
