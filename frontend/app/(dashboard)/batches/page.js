'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { SkeletonTable } from '../../components/Skeleton';

export default function BatchesPage() {
  const [batches, setBatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const token = Cookies.get('token');
        const res = await axios.get('http://localhost:5000/api/inventory/batches/all', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const formatted = res.data.data.map(b => ({
           id: b.id,
           product: b.product ? b.product.name : 'Unknown',
           batchNumber: b.batchNumber,
           qty: b.qty,
           expiryDate: b.expiryDate.split('T')[0],
           status: b.dynamicStatus
        }));
        setBatches(formatted);
      } catch (err) {
        console.error("Failed to fetch batches", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBatches();
  }, []);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-700 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Expiry Priority Board</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Pantau seluruh siklus hidup batch (lot) produk di gudang Anda.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden text-sm">
        <table className="w-full text-left">
           <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 uppercase text-xs border-b border-slate-200 dark:border-slate-700">
             <tr>
               <th className="px-5 py-3">Status</th>
               <th className="px-5 py-3">Nama Produk</th>
               <th className="px-5 py-3">No. Batch</th>
               <th className="px-5 py-3">Exp. Date</th>
               <th className="px-5 py-3 text-right">Stok Fisik</th>
             </tr>
           </thead>
           <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
             {isLoading ? (
               <SkeletonTable rows={8} cols={5} />
             ) : batches.length === 0 ? (
               <tr><td colSpan="5" className="py-8 text-center text-slate-500 font-medium italic">Tidak ada batch terdaftar dengan stok tersedia.</td></tr>
             ) : (
               batches.map(b => (
                 <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4">
                      {b.status === 'EXPIRED' && <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400 border border-red-200 dark:border-red-800/50">EXPIRED</span>}
                      {b.status === 'NEAR_EXPIRY' && <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50">NEAR EXPIRY</span>}
                      {b.status === 'SAFE' && <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-400 border border-green-200 dark:border-green-800/50">SAFE</span>}
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-900 dark:text-white uppercase tracking-tight">{b.product}</td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-500">{b.batchNumber}</td>
                    <td className={`px-5 py-4 font-black ${b.status === 'EXPIRED' ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'}`}>{b.expiryDate}</td>
                    <td className="px-5 py-4 text-right font-black text-blue-600 dark:text-blue-400 underline decoration-dotted">{b.qty} PCS</td>
                 </tr>
               ))
             )}
           </tbody>
        </table>
      </div>
    </div>
  );
}
