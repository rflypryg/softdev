const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// ============ STOK MASUK ============
const getAllStokMasuk = async (req, res) => {
  try {
    const stok = await prisma.stokMasuk.findMany({
      include: { produk: true, supplier: true },
      orderBy: { tanggalMasuk: 'desc' },
    });
    res.json({ message: 'Berhasil', data: stok });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createStokMasuk = async (req, res) => {
  try {
    const { produkId, supplierId, jumlah, hargaBeli, tanggalMasuk, keterangan } = req.body;

    if (!produkId || !supplierId || !jumlah || !hargaBeli) {
      return res.status(400).json({ message: 'Produk, supplier, jumlah, dan harga beli wajib diisi.' });
    }

    // Buat stok masuk & update stok produk dalam satu transaksi
    const [stokMasuk] = await prisma.$transaction([
      prisma.stokMasuk.create({
        data: {
          produkId: parseInt(produkId),
          supplierId: parseInt(supplierId),
          jumlah: parseInt(jumlah),
          hargaBeli: parseFloat(hargaBeli),
          tanggalMasuk: tanggalMasuk ? new Date(tanggalMasuk) : new Date(),
          keterangan,
        },
        include: { produk: true, supplier: true },
      }),
      prisma.produk.update({
        where: { id: parseInt(produkId) },
        data: { stokSaat: { increment: parseInt(jumlah) } },
      }),
    ]);

    res.status(201).json({ message: 'Stok masuk berhasil dicatat.', data: stokMasuk });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ============ STOK KELUAR ============
const getAllStokKeluar = async (req, res) => {
  try {
    const stok = await prisma.stokKeluar.findMany({
      include: { produk: true },
      orderBy: { tanggalKeluar: 'desc' },
    });
    res.json({ message: 'Berhasil', data: stok });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createStokKeluar = async (req, res) => {
  try {
    const { produkId, jumlah, alasan, tanggalKeluar } = req.body;

    if (!produkId || !jumlah) {
      return res.status(400).json({ message: 'Produk dan jumlah wajib diisi.' });
    }

    const produk = await prisma.produk.findUnique({ where: { id: parseInt(produkId) } });
    if (!produk) return res.status(404).json({ message: 'Produk tidak ditemukan.' });
    if (produk.stokSaat < parseInt(jumlah)) {
      return res.status(400).json({ message: `Stok tidak mencukupi. Stok saat ini: ${produk.stokSaat}` });
    }

    const [stokKeluar] = await prisma.$transaction([
      prisma.stokKeluar.create({
        data: {
          produkId: parseInt(produkId),
          jumlah: parseInt(jumlah),
          alasan,
          tanggalKeluar: tanggalKeluar ? new Date(tanggalKeluar) : new Date(),
        },
        include: { produk: true },
      }),
      prisma.produk.update({
        where: { id: parseInt(produkId) },
        data: { stokSaat: { decrement: parseInt(jumlah) } },
      }),
    ]);

    res.status(201).json({ message: 'Stok keluar berhasil dicatat.', data: stokKeluar });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ============ DASHBOARD SUMMARY ============
const getDashboardSummary = async (req, res) => {
  try {
    const totalProduk = await prisma.produk.count();
    const totalKategori = await prisma.kategori.count();
    const totalSupplier = await prisma.supplier.count();

    const today = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(today.getDate() + 7);

    const produkHampirKadaluwarsa = await prisma.produk.count({
      where: { tanggalKadaluwarsa: { lte: sevenDaysFromNow, gte: today } },
    });

    const produkKadaluwarsa = await prisma.produk.count({
      where: { tanggalKadaluwarsa: { lt: today } },
    });

    const stokRendah = await prisma.produk.count({
      where: { stokSaat: { lte: prisma.produk.fields.stokMinimum } },
    });

    const produkHampirKadaluwarsaList = await prisma.produk.findMany({
      where: { tanggalKadaluwarsa: { lte: sevenDaysFromNow, gte: today } },
      include: { kategori: true },
      orderBy: { tanggalKadaluwarsa: 'asc' },
      take: 5,
    });

    res.json({
      data: {
        totalProduk,
        totalKategori,
        totalSupplier,
        produkHampirKadaluwarsa,
        produkKadaluwarsa,
        produkHampirKadaluwarsaList,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { getAllStokMasuk, createStokMasuk, getAllStokKeluar, createStokKeluar, getDashboardSummary };
