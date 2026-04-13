const prisma = require('../utils/prisma');
const asyncHandler = require('express-async-handler');

const getOwnerInsights = asyncHandler(async (req, res) => {
  // Aggregate stats
  const activeProducts = await prisma.product.count({ where: { isActive: true } });
  
  // Current month bounds
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  // Sum positive movements (STOCK_IN) 
  const stockInResult = await prisma.stockMovement.aggregate({
    _sum: { qty: true },
    where: { 
      type: 'STOCK_IN', 
      qty: { gt: 0 },
      createdAt: { gte: startOfMonth }
    }
  });

  // Sum negative movements (STOCK_OUT)
  const stockOutResult = await prisma.stockMovement.aggregate({
    _sum: { qty: true },
    where: { 
      type: 'STOCK_OUT', 
      qty: { lt: 0 },
      createdAt: { gte: startOfMonth }
    }
  });

  // Detect anomalies / expiry estimates
  // E.g. find expired batches that still have stock
  const expiredBatches = await prisma.productBatch.findMany({
    where: {
      expiryDate: { lte: new Date() },
      qty: { gt: 0 }
    },
    include: { product: true }
  });

  const anomalies = expiredBatches.map(b => ({
    id: b.id,
    type: 'EXPIRED_WITH_STOCK',
    product: b.product.name,
    batch: b.batchNumber,
    qty: b.qty
  }));

  // 1. Deteksi Barang Mau Kedaluwarsa (HIGH)
  const nearExpiryDate = new Date();
  nearExpiryDate.setDate(nearExpiryDate.getDate() + 30);
  
  const nearExpiryBatches = await prisma.productBatch.findMany({
     where: {
        qty: { gt: 0 },
        expiryDate: { gt: new Date(), lte: nearExpiryDate }
     },
     include: { product: true }
  });

  const expiryActions = nearExpiryBatches.map(b => ({
     id: `exp-${b.id}`,
     type: 'EXPIRY',
     priority: 'HIGH',
     msg: `Batch ${b.batchNumber} (${b.product.name}) akan kedaluwarsa!`
  }));

  // 2. Deteksi Low Stock & Out of Stock (MEDIUM/HIGH)
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: { batches: true }
  });

  const stockActions = [];
  products.forEach(p => {
    const totalStock = p.batches.reduce((acc, b) => acc + b.qty, 0);
    
    if (totalStock === 0) {
      stockActions.push({
        id: `oos-${p.id}`,
        type: 'OUT_OF_STOCK',
        priority: 'HIGH',
        msg: `STOK KOSONG: ${p.name} habis total!`
      });
    } else if (totalStock <= p.minStock) {
      stockActions.push({
        id: `low-${p.id}`,
        type: 'LOW_STOCK',
        priority: 'MEDIUM',
        msg: `Stok menipis: ${p.name} sisa ${totalStock} (Min. ${p.minStock})`
      });
    }
  });

  const actionQueue = [...expiryActions, ...stockActions].sort((a, b) => {
    if (a.priority === 'HIGH' && b.priority !== 'HIGH') return -1;
    if (a.priority !== 'HIGH' && b.priority === 'HIGH') return 1;
    return 0;
  });

  res.json({
    products: activeProducts,
    stockIn: stockInResult._sum.qty || 0,
    stockOut: Math.abs(stockOutResult._sum.qty || 0),
    lossValue: "Rp " + (expiredBatches.reduce((sum, b) => sum + b.qty * 10000, 0)).toLocaleString('id-ID'), // dummy estimation value
    anomalies,
    actionQueue
  });
});

module.exports = { getOwnerInsights };
