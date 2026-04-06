const express = require('express');
const router = express.Router();
const { getAllProduk, getProdukById, createProduk, updateProduk, deleteProduk } = require('../controllers/produk.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/', getAllProduk);
router.get('/:id', getProdukById);
router.post('/', createProduk);
router.put('/:id', updateProduk);
router.delete('/:id', deleteProduk);

module.exports = router;
