const prisma = require('../utils/prisma');
const asyncHandler = require('express-async-handler');
const { z } = require('zod');

const categorySchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
});

const getCategories = asyncHandler(async (req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { products: true }
      }
    }
  });
  res.json({ data: categories });
});

const createCategory = asyncHandler(async (req, res) => {
  const parsedData = categorySchema.parse(req.body);
  
  const slug = parsedData.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const existing = await prisma.category.findUnique({
    where: { slug }
  });

  if (existing) {
    return res.status(400).json({ message: 'Category already exists' });
  }

  const category = await prisma.category.create({
    data: {
      name: parsedData.name,
      slug,
      description: parsedData.description
    }
  });

  res.status(201).json({ message: 'Category created', data: category });
});

module.exports = { getCategories, createCategory };
