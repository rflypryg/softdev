const prisma = require('../utils/prisma');
const asyncHandler = require('express-async-handler');
const { z } = require('zod');

const stockInSchema = z.object({
  productId: z.string().uuid(),
  batchNumber: z.string().min(1).optional(),
  qty: z.number().int().positive(),
  expiryDate: z.string().datetime(), // ISO datetime
  notes: z.string().optional()
});

const stockOutSchema = z.object({
  productId: z.string().uuid(),
  batchId: z.string().uuid(),
  qty: z.number().int().positive(),
  notes: z.string().optional()
});

const adjustStockSchema = z.object({
  batchId: z.string().uuid(),
  reason: z.enum(['DAMAGED', 'LOST', 'EXPIRED', 'CORRECTION', 'OTHER']),
  qtyDiff: z.number().int(), // positive to add stock, negative to reduce
  notes: z.string().min(3) // Make notes required for auditing
});

const stockIn = asyncHandler(async (req, res) => {
  const parsedData = stockInSchema.parse(req.body);
  const { productId, qty, expiryDate, notes } = parsedData;
  let batchNumber = parsedData.batchNumber;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return res.status(404).json({ message: 'Product not found' });

  // Generate automated batch number if not provided
  if (!batchNumber) {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const count = await prisma.productBatch.count({ where: { productId } });
    batchNumber = `B-${dateStr}-${(count + 1).toString().padStart(3, '0')}`;
  }

  const result = await prisma.$transaction(async (tx) => {
    let batch = await tx.productBatch.findUnique({
      where: { productId_batchNumber: { productId, batchNumber } }
    });

    if (batch) {
      batch = await tx.productBatch.update({
        where: { id: batch.id },
        data: { qty: batch.qty + qty, updatedAt: new Date() }
      });
    } else {
      batch = await tx.productBatch.create({
        data: {
          productId,
          batchNumber,
          qty,
          expiryDate: new Date(expiryDate)
        }
      });
    }

    // Signed Ledger entry (+qty)
    const movement = await tx.stockMovement.create({
      data: {
        productId,
        batchId: batch.id,
        userId: req.user.id,
        type: 'STOCK_IN',
        qty: Math.abs(qty), // Explicit positive
        notes
      }
    });

    return { batch, movement };
  });

  res.status(201).json({ message: 'Stock added successfully', data: result });
});

const stockOut = asyncHandler(async (req, res) => {
  const parsedData = stockOutSchema.parse(req.body);
  const { productId, batchId, qty, notes } = parsedData;

  const result = await prisma.$transaction(async (tx) => {
    const batch = await tx.productBatch.findUnique({ where: { id: batchId } });
    if (!batch) throw new Error('Batch not found');
    if (batch.productId !== productId) throw new Error('Batch does not belong to this product');
    if (batch.qty < qty) throw new Error(`Insufficient stock in batch. Available: ${batch.qty}, Requested: ${qty}`);

    const updatedBatch = await tx.productBatch.update({
      where: { id: batchId },
      data: { qty: batch.qty - qty, updatedAt: new Date() }
    });

    // Signed Ledger entry (-qty)
    const movement = await tx.stockMovement.create({
      data: {
        productId,
        batchId,
        userId: req.user.id,
        type: 'STOCK_OUT',
        qty: -Math.abs(qty), // Explicit negative
        notes
      }
    });

    return { batch: updatedBatch, movement };
  });

  res.status(201).json({ message: 'Stock removed successfully', data: result });
});

const adjustStock = asyncHandler(async (req, res) => {
  const parsedData = adjustStockSchema.parse(req.body);
  const { batchId, reason, qtyDiff, notes } = parsedData;

  if (qtyDiff === 0) return res.status(400).json({ message: 'Adjustment must be non-zero' });

  const result = await prisma.$transaction(async (tx) => {
    const batch = await tx.productBatch.findUnique({ where: { id: batchId }, include: { product: true } });
    if (!batch) throw new Error('Batch not found');

    const newQty = batch.qty + qtyDiff;
    if (newQty < 0) throw new Error(`Adjustment causes negative stock. Current stock: ${batch.qty}`);

    const updatedBatch = await tx.productBatch.update({
      where: { id: batchId },
      data: { qty: newQty, updatedAt: new Date() }
    });

    const adjustment = await tx.stockAdjustment.create({
      data: {
        batchId,
        userId: req.user.id,
        reason,
        qtyDiff,
        notes
      }
    });

    const movement = await tx.stockMovement.create({
      data: {
        productId: batch.productId,
        batchId,
        userId: req.user.id,
        type: 'ADJUSTMENT',
        qty: qtyDiff, // Matches the mathematical direction
        referenceId: adjustment.id,
        notes: `Adjustment: ${reason} - ${notes}`
      }
    });

    return { batch: updatedBatch, adjustment, movement };
  });

  res.status(201).json({ message: 'Stock adjusted successfully', data: result });
});

const getBatches = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const batches = await prisma.productBatch.findMany({
    where: { productId, qty: { gt: 0 } },
    orderBy: { expiryDate: 'asc' } // FEFO order
  });

  // Dynamic expiry calculation on response
  const now = new Date();
  const enhancedBatches = batches.map(batch => {
    const diffTime = new Date(batch.expiryDate) - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let dynamicStatus = 'SAFE';
    if (diffDays <= 0) dynamicStatus = 'EXPIRED';
    else if (diffDays <= 30) dynamicStatus = 'NEAR_EXPIRY';

    return {
      ...batch,
      dynamicStatus,
      daysToExpiry: diffDays
    };
  });

  res.json({ data: enhancedBatches });
});

const getMovements = asyncHandler(async (req, res) => {
  const movements = await prisma.stockMovement.findMany({
    take: 100,
    orderBy: { createdAt: 'desc' },
    include: {
      product: { select: { name: true, sku: true } },
      batch: { select: { batchNumber: true, expiryDate: true } },
      user: { select: { name: true } }
    }
  });
  res.json({ data: movements });
});

const getAllBatches = asyncHandler(async (req, res) => {
  const batches = await prisma.productBatch.findMany({
    where: { qty: { gt: 0 } },
    include: { product: true },
    orderBy: { expiryDate: 'asc' }
  });

  const now = new Date();
  const enhancedBatches = batches.map(batch => {
    const diffTime = new Date(batch.expiryDate) - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let dynamicStatus = 'SAFE';
    if (diffDays <= 0) dynamicStatus = 'EXPIRED';
    else if (diffDays <= 30) dynamicStatus = 'NEAR_EXPIRY';

    return {
      ...batch,
      dynamicStatus,
      daysToExpiry: diffDays
    };
  });

  res.json({ data: enhancedBatches });
});

module.exports = { stockIn, stockOut, adjustStock, getBatches, getAllBatches, getMovements };
