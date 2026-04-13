const prisma = require('../utils/prisma');
const asyncHandler = require('express-async-handler');

// Dummy parser (In real setup, use multer + xlsx)
const importExcel = asyncHandler(async (req, res) => {
  // Expected body: { rows: [] } mapped by frontend from Excel
  const { rows, fileName } = req.body;
  if (!rows || !Array.isArray(rows)) return res.status(400).json({ message: 'Invalid payload' });

  let successRows = 0;
  let failedRows = 0;
  let errorDetails = [];

  // Atomic transaction
  await prisma.$transaction(async (tx) => {
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        
        try {
          // Normalization & Category validation
          const rawCategory = row.category || 'Uncategorized';
          const slug = rawCategory.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');

          let category = await tx.category.findUnique({ where: { slug } });
          if (!category) {
            category = await tx.category.create({ data: { name: rawCategory.trim(), slug } });
          }

          // Proceed with Upsert Product and Add Stock Movement
          const sku = row.sku.trim();
          let product = await tx.product.findUnique({ where: { sku } });
          if (!product) {
            product = await tx.product.create({
              data: {
                sku,
                name: row.name.trim(),
                categoryId: category.id,
                minStock: row.minStock || 0
              }
            });
          }

          if (row.qty && row.expiryDate && row.qty > 0) {
            const batchNumber = row.batchNumber || `B-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-P${product.id.slice(0,4)}`;
            
            let batch = await tx.productBatch.findUnique({
               where: { productId_batchNumber: { productId: product.id, batchNumber } }
            });

            if (!batch) {
               batch = await tx.productBatch.create({
                 data: {
                   productId: product.id,
                   batchNumber,
                   qty: parseInt(row.qty),
                   expiryDate: new Date(row.expiryDate)
                 }
               });

               await tx.stockMovement.create({
                 data: {
                    productId: product.id,
                    batchId: batch.id,
                    userId: req.user.id,
                    type: 'STOCK_IN',
                    qty: parseInt(row.qty),
                    notes: 'Excel Import'
                 }
               });
            }
          }
          successRows++;
        } catch(e) {
          failedRows++;
          errorDetails.push({ row: i + 1, error: e.message });
          // Force transaction rollback if any row fails
          throw new Error(`Row ${i + 1} failed: ${e.message}`); 
        }
    }

    await tx.importLog.create({
        data: {
            userId: req.user.id,
            fileName: fileName || 'Unknown.xlsx',
            totalRows: rows.length,
            successRows,
            failedRows,
            errorDetails
        }
    });

  });

  res.status(201).json({ message: 'Import successful', summary: { successRows, failedRows } });
});

module.exports = { importExcel };
