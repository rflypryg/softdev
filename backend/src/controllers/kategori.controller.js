const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAllKategori = async (req, res) => {
  try {
    const kategori = await prisma.kategori.findMany({
      include: { _count: { select: { produk: true } } },
      orderBy: { nama: 'asc' },
    });
    res.json({ message: 'Berhasil', data: kategori });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getKategoriById = async (req, res) => {
  try {
    const kategori = await prisma.kategori.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { produk: true },
    });
    if (!kategori) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });
    res.json({ data: kategori });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createKategori = async (req, res) => {
  try {
    const { nama, deskripsi } = req.body;
    if (!nama) return res.status(400).json({ message: 'Nama kategori wajib diisi.' });

    const kategori = await prisma.kategori.create({ data: { nama, deskripsi } });
    res.status(201).json({ message: 'Kategori berhasil ditambahkan.', data: kategori });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Nama kategori sudah ada.' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateKategori = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nama, deskripsi } = req.body;

    const existing = await prisma.kategori.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });

    const kategori = await prisma.kategori.update({ where: { id }, data: { nama, deskripsi } });
    res.json({ message: 'Kategori berhasil diperbarui.', data: kategori });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteKategori = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.kategori.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Kategori tidak ditemukan.' });

    await prisma.kategori.delete({ where: { id } });
    res.json({ message: 'Kategori berhasil dihapus.' });
  } catch (error) {
    if (error.code === 'P2003') {
      return res.status(400).json({ message: 'Kategori tidak dapat dihapus karena masih digunakan produk.' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getAllKategori, getKategoriById, createKategori, updateKategori, deleteKategori };
