const express = require('express');
const { stockIn, stockOut, adjustStock, getBatches, getAllBatches, getMovements } = require('../controllers/inventory.controller');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(requireAuth);

router.post('/in', requireRole('ADMIN'), stockIn);
router.post('/out', requireRole('ADMIN'), stockOut);
router.post('/adjust', requireRole('ADMIN'), adjustStock);
router.get('/batches/all', getAllBatches);
router.get('/batches/:productId', getBatches);
router.get('/movements', requireRole('OWNER'), getMovements);

module.exports = router;
