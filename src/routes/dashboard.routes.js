const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('read:dashboard'));

router.get('/summary', dashboardController.getSummary);
router.get('/categories', dashboardController.getCategoryTotals);
router.get('/recent', dashboardController.getRecentActivity);
router.get('/monthly-trends', dashboardController.getMonthlyTrends);
router.get('/weekly-trends', dashboardController.getWeeklyTrends);
router.get('/', dashboardController.getDashboard);

module.exports = router;
