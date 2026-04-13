const express = require('express');
const { importExcel } = require('../controllers/import.controller');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(requireAuth);
router.post('/excel', requireRole('ADMIN'), importExcel);

module.exports = router;
