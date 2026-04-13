const express = require('express');
const { getProducts, getProduct, createProduct, updateProduct, toggleProductStatus } = require('../controllers/product.controller');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', getProducts);
router.get('/:id', getProduct);

router.post('/', requireRole('ADMIN'), createProduct);
router.put('/:id', requireRole('ADMIN'), updateProduct);
router.patch('/:id/toggle-status', requireRole('ADMIN'), toggleProductStatus);

module.exports = router;
