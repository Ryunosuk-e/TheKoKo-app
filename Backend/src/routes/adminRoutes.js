const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/auth');

// All admin routes require admin role
router.use(authenticate, requireRole(['admin']));

router.get('/overview', adminController.getAdminOverview);
router.get('/review-queue', adminController.getReviewQueue);
router.post('/resources/:id/approve', adminController.approveResource);
router.post('/resources/:id/reject', adminController.rejectResource);
router.put('/resources/:id/edit-approve', adminController.editAndApprove);

module.exports = router;
