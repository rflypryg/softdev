const express = require('express');
const { getCategories, createCategory } = require('../controllers/category.controller');
const { requireAuth, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', getCategories);
router.post('/', requireRole('ADMIN'), createCategory);

module.exports = router;
