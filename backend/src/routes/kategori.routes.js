const express = require('express');
const router = express.Router();
const { getAllKategori, getKategoriById, createKategori, updateKategori, deleteKategori } = require('../controllers/kategori.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/', getAllKategori);
router.get('/:id', getKategoriById);
router.post('/', createKategori);
router.put('/:id', updateKategori);
router.delete('/:id', deleteKategori);

module.exports = router;
