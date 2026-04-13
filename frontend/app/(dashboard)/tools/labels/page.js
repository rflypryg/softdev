'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import Barcode from 'react-barcode';
import { SkeletonTable } from '../../../components/Skeleton';

export default function LabelsPage() {
  const [products, setProducts] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = Cookies.get('token');
        const res = await axios.get('http://localhost:5000/api/products', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProducts(res.data.data);
      } catch (err) {
        console.error("Failed to fetch products", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const toggleProduct = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const selectedProducts = products.filter(p => selectedIds.includes(p.id));

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Shelf Label Generator</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Pilih produk untuk mencetak label rak barcode.</p>
        </div>
        <button 
          onClick={handlePrint}
          disabled={selectedIds.length === 0}
          className={`px-6 py-2 bg-blue-600 text-white rounded-lg font-bold shadow-lg transition-all flex items-center ${selectedIds.length === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700 active:scale-95'}`}
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
          Cetak {selectedIds.length} Label
        </button>
      </div>

      <div className="no-print grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Product Selection */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
             <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">Daftar Produk</h3>
          </div>
          <div className="max-h-[500px] overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/50 dark:bg-slate-900/30 text-xs text-slate-500 uppercase">
                <tr>
                   <th className="px-4 py-2 w-10">Select</th>
                   <th className="px-4 py-2">Nama Produk</th>
                   <th className="px-4 py-2">SKU</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {isLoading ? (
                  <SkeletonTable rows={10} cols={3} />
                ) : products.map(p => (
                  <tr key={p.id} className={`hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors cursor-pointer ${selectedIds.includes(p.id) ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''}`} onClick={() => toggleProduct(p.id)}>
                    <td className="px-4 py-3">
                       <input type="checkbox" checked={selectedIds.includes(p.id)} onChange={() => {}} className="w-4 h-4 rounded text-blue-600" />
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{p.name}</td>
                    <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Live Preview */}
        <div className="bg-slate-100 dark:bg-slate-900/50 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-6 flex flex-col items-center justify-start overflow-y-auto max-h-[580px]">
           {selectedIds.length === 0 ? (
             <div className="text-center py-20 text-slate-400">
                <svg className="w-16 h-16 mx-auto mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                <p className="font-medium italic">Pilih produk di sebelah kiri untuk melihat preview label.</p>
             </div>
           ) : (
             <div className="w-full space-y-4">
                <h3 className="text-xs font-black uppercase text-slate-500 mb-4 tracking-widest text-center">Preview Layout Cetak</h3>
                <div className="grid grid-cols-1 gap-4">
                  {selectedProducts.map(p => (
                    <div key={p.id} className="bg-white p-4 rounded border shadow-sm flex flex-col items-center text-center text-black">
                       <p className="text-sm font-bold uppercase truncate w-full">{p.name}</p>
                       <div className="my-2 grayscale">
                          <Barcode value={p.sku} width={1.5} height={50} fontSize={12} margin={0} />
                       </div>
                       <p className="text-[10px] text-zinc-500 font-mono italic">Produced with Control Tower UMKM</p>
                    </div>
                  ))}
                </div>
             </div>
           )}
        </div>
      </div>

      {/* PRINT-ONLY AREA */}
      <div className="hidden print-area w-full">
         <div className="grid grid-cols-3 gap-2">
            {selectedProducts.map(p => (
              <div key={p.id} className="border border-black p-4 flex flex-col items-center text-center bg-white text-black h-[140px] justify-center overflow-hidden">
                <p className="text-xs font-bold uppercase mb-1">{p.name}</p>
                <div className="my-1">
                   <Barcode value={p.sku} width={1.2} height={40} fontSize={10} margin={0} />
                </div>
                <p className="text-[8px] font-mono mt-1 italic">Control Tower Inventory</p>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
}
