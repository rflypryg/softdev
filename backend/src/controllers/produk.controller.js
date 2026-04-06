const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAllProduk = async (req, res) => {
  try {
    const { search, kategoriId, expiringSoon } = req.query;

    const where = {};
    if (search) {
      where.OR = [
        { nama: { contains: search, mode: 'insensitive' } },
        { kode: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (kategoriId) where.kategoriId = parseInt(kategoriId);
    if (expiringSoon === 'true') {
      const sevenDaysFromNow = new Date();
      sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
      where.tanggalKadaluwarsa = { lte: sevenDaysFromNow };
    }

    const produk = await prisma.produk.findMany({
      where,
      include: { kategori: true, supplier: true },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ message: 'Berhasil', data: produk });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getProdukById = async (req, res) => {
  try {
    const produk = await prisma.produk.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { kategori: true, supplier: true, stokMasuk: true, stokKeluar: true },
    });
    if (!produk) return res.status(404).json({ message: 'Produk tidak ditemukan.' });
    res.json({ data: produk });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createProduk = async (req, res) => {
  try {
    const { nama, kode, deskripsi, harga, stokSaat, stokMinimum, tanggalKadaluwarsa, gambar, kategoriId, supplierId } = req.body;

    if (!nama || !kode || !harga || !kategoriId || !supplierId) {
      return res.status(400).json({ message: 'Nama, kode, harga, kategori, dan supplier wajib diisi.' });
    }

    const produk = await prisma.produk.create({
      data: {
        nama,
        kode,
        deskripsi,
        harga: parseFloat(harga),
        stokSaat: parseInt(stokSaat) || 0,
        stokMinimum: parseInt(stokMinimum) || 5,
        tanggalKadaluwarsa: tanggalKadaluwarsa ? new Date(tanggalKadaluwarsa) : null,
        gambar,
        kategoriId: parseInt(kategoriId),
        supplierId: parseInt(supplierId),
      },
      include: { kategori: true, supplier: true },
    });

    res.status(201).json({ message: 'Produk berhasil ditambahkan.', data: produk });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ message: 'Kode produk sudah digunakan.' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateProduk = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { nama, kode, deskripsi, harga, stokSaat, stokMinimum, tanggalKadaluwarsa, gambar, kategoriId, supplierId } = req.body;

    const existing = await prisma.produk.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Produk tidak ditemukan.' });

    const produk = await prisma.produk.update({
      where: { id },
      data: {
        nama,
        kode,
        deskripsi,
        harga: harga ? parseFloat(harga) : undefined,
        stokSaat: stokSaat !== undefined ? parseInt(stokSaat) : undefined,
        stokMinimum: stokMinimum !== undefined ? parseInt(stokMinimum) : undefined,
        tanggalKadaluwarsa: tanggalKadaluwarsa ? new Date(tanggalKadaluwarsa) : undefined,
        gambar,
        kategoriId: kategoriId ? parseInt(kategoriId) : undefined,
        supplierId: supplierId ? parseInt(supplierId) : undefined,
      },
      include: { kategori: true, supplier: true },
    });

    res.json({ message: 'Produk berhasil diperbarui.', data: produk });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteProduk = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.produk.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Produk tidak ditemukan.' });

    await prisma.produk.delete({ where: { id } });
    res.json({ message: 'Produk berhasil dihapus.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getAllProduk, getProdukById, createProduk, updateProduk, deleteProduk };
