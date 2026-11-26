const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resourceController');
const { optionalAuth, authenticate } = require('../middleware/auth');

router.get('/search', optionalAuth, resourceController.searchResources);
router.get('/bookmarks', authenticate, resourceController.getUserBookmarks);
router.get('/:id', optionalAuth, resourceController.getResourceById);
router.post('/:id/bookmark', authenticate, resourceController.toggleBookmark);

module.exports = router;
