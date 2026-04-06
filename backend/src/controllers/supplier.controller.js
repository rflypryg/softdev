const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAllSupplier = async (req, res) => {
  try {
    const supplier = await prisma.supplier.findMany({
      include: { _count: { select: { produk: true } } },
      orderBy: { nama: 'asc' },
    });
    res.json({ message: 'Berhasil', data: supplier });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getSupplierById = async (req, res) => {
  try {
    const supplier = await prisma.supplier.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { produk: true },
    });
    if (!supplier) return res.status(404).json({ message: 'Supplier tidak ditemukan.' });
    res.json({ data: supplier });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createSupplier = async (req, res) => {
  try {
    const { nama, kontak, alamat, email } = req.body;
    if (!nama) return res.status(400).json({ message: 'Nama supplier wajib diisi.' });

    const supplier = await prisma.supplier.create({ data: { nama, kontak, alamat, email } });
    res.status(201).json({ message: 'Supplier berhasil ditambahkan.', data: supplier });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateSupplier = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nama, kontak, alamat, email } = req.body;

    const existing = await prisma.supplier.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Supplier tidak ditemukan.' });

    const supplier = await prisma.supplier.update({ where: { id }, data: { nama, kontak, alamat, email } });
    res.json({ message: 'Supplier berhasil diperbarui.', data: supplier });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteSupplier = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.supplier.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Supplier tidak ditemukan.' });

    await prisma.supplier.delete({ where: { id } });
    res.json({ message: 'Supplier berhasil dihapus.' });
  } catch (error) {
    if (error.code === 'P2003') {
      return res.status(400).json({ message: 'Supplier tidak dapat dihapus karena masih digunakan produk.' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getAllSupplier, getSupplierById, createSupplier, updateSupplier, deleteSupplier };
