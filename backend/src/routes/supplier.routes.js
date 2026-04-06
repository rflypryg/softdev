const express = require('express');
const router = express.Router();
const { getAllSupplier, getSupplierById, createSupplier, updateSupplier, deleteSupplier } = require('../controllers/supplier.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/', getAllSupplier);
router.get('/:id', getSupplierById);
router.post('/', createSupplier);
router.put('/:id', updateSupplier);
router.delete('/:id', deleteSupplier);

module.exports = router;
