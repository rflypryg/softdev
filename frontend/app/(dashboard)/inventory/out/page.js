'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useRouter } from 'next/navigation';

export default function StockOutPage() {
  const router = useRouter();
  const [productList, setProductList] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [fefoModalOpen, setFefoModalOpen] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [qty, setQty] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Fetch products for dropdown search
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = Cookies.get('token');
        const res = await axios.get('http://localhost:5000/api/products', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProductList(res.data.data);
      } catch (err) {
        console.error("Failed to fetch products", err);
      }
    };
    fetchProducts();
  }, []);

  // Fetch batches when product selected
  const handleSelectProduct = async (product) => {
    setSelectedProduct(product);
    setSelectedBatch(null);
    setSearchTerm(product.name);
    try {
      const token = Cookies.get('token');
      const res = await axios.get(`http://localhost:5000/api/inventory/batches/${product.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBatches(res.data.data);
    } catch (err) {
      console.error("Failed to fetch batches", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct || !selectedBatch || !qty) {
      alert("Harap lengkapi Produk, Batch, dan Kuantitas!");
      return;
    }

    setIsLoading(true);
    try {
      const token = Cookies.get('token');
      await axios.post('http://localhost:5000/api/inventory/out', {
        productId: selectedProduct.id,
        batchId: selectedBatch.id,
        qty: parseInt(qty),
        notes
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert(`Stok ${selectedProduct.name} berhasil dikeluarkan!`);
      router.push('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || "Gagal mengeluarkan stok";
      alert(`Error: ${msg}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-700 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Formulir Stok Keluar</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Keluarkan barang berdasar rekomendasi FEFO (Kualitas Terjamin).</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <form className="space-y-6" onSubmit={handleSubmit}>
          
          {/* Product Selection */}
          <div className="relative">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Cari Produk *</label>
            <input 
              type="text" 
              placeholder="Ketik nama atau SKU..." 
              className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                if (selectedProduct && e.target.value !== selectedProduct.name) setSelectedProduct(null);
              }}
            />
            
            {/* Dropdown Results */}
            {searchTerm && !selectedProduct && (
              <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                {productList
                  .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map(p => (
                    <button 
                      key={p.id} 
                      type="button"
                      onClick={() => handleSelectProduct(p)}
                      className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm flex justify-between"
                    >
                      <span className="font-medium text-slate-900 dark:text-white">{p.name}</span>
                      <span className="text-xs text-slate-500">{p.sku}</span>
                    </button>
                  ))}
              </div>
            )}

            {selectedProduct && (
              <div className="mt-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-xl flex items-center justify-between">
                <div>
                   <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Produk Terpilih</p>
                   <p className="text-sm font-black text-slate-900 dark:text-white mt-1">{selectedProduct.name}</p>
                   <p className="text-xs text-slate-500">{selectedProduct.sku}</p>
                </div>
                <button 
                  type="button" 
                  onClick={() => setFefoModalOpen(true)} 
                  className={`px-4 py-2 rounded-lg font-bold text-sm shadow-sm transition-all ${selectedBatch ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'}`}
                >
                  {selectedBatch ? `Batch: ${selectedBatch.batchNumber}` : 'Pilih Batch (FEFO)'}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Kuantitas Keluar *</label>
                <input 
                  type="number" 
                  min="1" 
                  required 
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900" 
                  value={qty} 
                  onChange={e => setQty(e.target.value)} 
                  placeholder={selectedBatch ? `Maks. ${selectedBatch.qty}` : '0'}
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Catatan / Referensi</label>
                <input 
                  type="text" 
                  placeholder="No Invoice / Nama Pelanggan..." 
                  className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900" 
                  value={notes} 
                  onChange={e => setNotes(e.target.value)}
                />
             </div>
          </div>

          <div className="pt-4 flex justify-end">
             <button 
               type="submit" 
               disabled={isLoading || !selectedBatch}
               className={`px-8 py-3 bg-blue-600 text-white font-black rounded-xl shadow-lg transition-all ${isLoading || !selectedBatch ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700 hover:shadow-blue-500/20 active:scale-95'}`}
             >
               {isLoading ? 'Memproses...' : 'KONFIRMASI STOK KELUAR →'}
             </button>
          </div>
        </form>
      </div>

      {/* FEFO Modal */}
      {fefoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden border border-slate-200 dark:border-slate-700 scale-in">
               <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                  <div>
                     <h3 className="text-lg font-bold text-slate-900 dark:text-white italic underline decoration-blue-500">Rekomendasi FEFO</h3>
                     <p className="text-xs text-slate-500 dark:text-slate-400">First Expired First Out - Utamakan barang paling cepat basi.</p>
                  </div>
                  <button onClick={() => setFefoModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                  </button>
               </div>
               <div className="p-6">
                <div className="space-y-3">
                  {batches.length === 0 ? (
                    <div className="text-center py-10 text-slate-400">Tidak ada batch stok yang tersedia.</div>
                  ) : batches.map((batch, index) => (
                    <div 
                      key={batch.id} 
                      onClick={() => { setSelectedBatch(batch); setFefoModalOpen(false); }}
                      className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all cursor-pointer ${selectedBatch?.id === batch.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'}`}
                    >
                       <div className="flex items-center space-x-4">
                          <div className={`flex items-center justify-center h-8 w-8 rounded-full font-bold text-white ${index === 0 ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">Batch: {batch.batchNumber}</p>
                            <div className="text-xs flex items-center mt-1 space-x-4">
                               <span className="text-slate-500">Stok Tersedia: <span className="font-bold text-blue-600">{batch.qty}</span></span>
                               <span className="text-slate-500">Exp: <span className={`font-bold ${index === 0 ? 'text-red-600' : 'text-slate-800 dark:text-slate-200'}`}>{batch.expiryDate.split('T')[0]}</span></span>
                            </div>
                          </div>
                       </div>
                       {index === 0 && <span className="text-[10px] font-black px-2 py-1 bg-amber-100 text-amber-800 rounded dark:bg-amber-900/30 dark:text-amber-300 uppercase tracking-widest border border-amber-200">Wajib Keluar!</span>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
        </div>
      )}
    </div>
  );
}

