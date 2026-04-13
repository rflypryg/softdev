'use client';

import { useState } from 'react';

export default function StockInPage() {
  const [formData, setFormData] = useState({ sku: '', qty: '', expiryDate: '', batchNotes: '' });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-700 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Pemasukan Barang Masuk (Restock)</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Sistem akan secara otomatis membuat Batch Baru jika *Expiry Date* unik.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 sm:p-8">
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); alert('Saved!'); }}>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Cari Produk (SKU / Nama) *</label>
            <div className="flex gap-2">
              <input type="text" placeholder="Gunakan Barcode Scanner / Ketik nama..." required className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900" />
              <button type="button" className="px-4 py-2 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg border border-slate-300 dark:border-slate-600">Cari</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Kuantitas Masuk *</label>
                <input type="number" min="1" required placeholder="Jml Pcs/Box" className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900" value={formData.qty} onChange={e => setFormData({...formData, qty: e.target.value})} />
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tanggal Kedaluwarsa (Expired) *</label>
                <input type="date" required className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900" value={formData.expiryDate} onChange={e => setFormData({...formData, expiryDate: e.target.value})}/>
             </div>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Catatan Batch / No. Faktur</label>
             <textarea rows="2" placeholder="Cth: PO-2024/05/11 dari Supplier XYZ" className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-slate-900" value={formData.batchNotes} onChange={e => setFormData({...formData, batchNotes: e.target.value})}></textarea>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-end">
             <button type="submit" className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg shadow-sm transition-colors">
               Simpan & Masukkan ke Gudang
             </button>
          </div>
        </form>
      </div>
    </div>
  );
}
