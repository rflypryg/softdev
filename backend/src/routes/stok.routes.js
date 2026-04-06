const express = require('express');
const router = express.Router();
const { getAllStokMasuk, createStokMasuk, getAllStokKeluar, createStokKeluar, getDashboardSummary } = require('../controllers/stok.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/dashboard', getDashboardSummary);
router.get('/masuk', getAllStokMasuk);
router.post('/masuk', createStokMasuk);
router.get('/keluar', getAllStokKeluar);
router.post('/keluar', createStokKeluar);

module.exports = router;
