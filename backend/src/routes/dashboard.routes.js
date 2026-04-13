const express = require('express');
const { getOwnerInsights } = require('../controllers/dashboard.controller');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(requireAuth);
// Both OWNER and ADMIN might need basic dashboard, but owner-insights is specifically for OWNER/superadmin.
// Based on our fixed middleware, OWNER passes any requireRole checks. Let's make it requireRole('ADMIN') so either works.
router.get('/owner-insights', requireRole(['ADMIN', 'OWNER']), getOwnerInsights);

module.exports = router;
