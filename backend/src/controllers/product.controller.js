const prisma = require('../utils/prisma');
const asyncHandler = require('express-async-handler');
const { z } = require('zod');

const productSchema = z.object({
  sku: z.string().min(2),
  name: z.string().min(2),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  categoryId: z.string().uuid(),
  minStock: z.number().int().min(0).default(0),
});

const getProducts = asyncHandler(async (req, res) => {
  const products = await prisma.product.findMany({
    include: {
      category: true,
      batches: true,
    },
    orderBy: { createdAt: 'desc' }
  });

  // Calculate total stock per product from batches
  const productsWithStock = products.map(product => {
    const totalStock = product.batches.reduce((sum, batch) => sum + batch.qty, 0);
    return {
      ...product,
      totalStock
    };
  });

  res.json({ data: productsWithStock });
});

const getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      batches: {
        orderBy: { expiryDate: 'asc' }
      },
    }
  });

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.json({ data: product });
});

const createProduct = asyncHandler(async (req, res) => {
  const parsedData = productSchema.parse(req.body);

  const existingSku = await prisma.product.findUnique({ where: { sku: parsedData.sku } });
  if (existingSku) {
    return res.status(400).json({ message: 'SKU already exists' });
  }

  const categoryExists = await prisma.category.findUnique({ where: { id: parsedData.categoryId } });
  if (!categoryExists) {
    return res.status(400).json({ message: 'Category not found' });
  }

  const product = await prisma.product.create({
    data: parsedData
  });

  // Log activity
  await prisma.activityLog.create({
    data: {
      userId: req.user.id,
      action: 'PRODUCT_CREATED',
      details: { productId: product.id, sku: product.sku }
    }
  });

  res.status(201).json({ message: 'Product created', data: product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const parsedData = productSchema.parse(req.body);

  const existingProduct = await prisma.product.findUnique({ where: { id } });
  if (!existingProduct) {
    return res.status(404).json({ message: 'Product not found' });
  }

  if (parsedData.sku !== existingProduct.sku) {
    const skuCheck = await prisma.product.findUnique({ where: { sku: parsedData.sku } });
    if (skuCheck) return res.status(400).json({ message: 'SKU already in use' });
  }

  const product = await prisma.product.update({
    where: { id },
    data: parsedData
  });

  // Log activity
  await prisma.activityLog.create({
    data: {
      userId: req.user.id,
      action: 'PRODUCT_UPDATED',
      details: { productId: product.id }
    }
  });

  res.json({ message: 'Product updated', data: product });
});

const toggleProductStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const product = await prisma.product.findUnique({ 
    where: { id },
    include: { batches: true }
  });

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  // If turning off (soft delete)
  if (product.isActive) {
    const totalStock = product.batches.reduce((sum, batch) => sum + batch.qty, 0);
    if (totalStock > 0) {
      return res.status(400).json({ message: 'Cannot deactivate product with remaining stock. Adjust stock to 0 first.' });
    }
  }

  const updatedProduct = await prisma.product.update({
    where: { id },
    data: { isActive: !product.isActive }
  });

  res.json({ message: 'Product status updated', data: updatedProduct });
});

module.exports = { getProducts, getProduct, createProduct, updateProduct, toggleProductStatus };
