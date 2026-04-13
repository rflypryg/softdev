'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { SkeletonStatCards, SkeletonCard } from '../../components/Skeleton';

export default function DashboardPage() {
  const [stats, setStats] = useState({ products: 0, stockIn: 0, stockOut: 0, anomalies: [], actionQueue: [] });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = Cookies.get('token');
        const res = await axios.get('http://localhost:5000/api/dashboard/owner-insights', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
      } catch (error) {
        console.error("Failed to fetch dashboard insights", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (isLoading) return (
    <div className="space-y-6">
      <div className="h-8 bg-slate-200 dark:bg-slate-700 w-1/4 rounded animate-pulse mb-6"></div>
      <SkeletonStatCards count={4} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="h-[400px] bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 animate-pulse"></div>
        <div className="h-[400px] bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 animate-pulse"></div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Control Tower</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Visibilitas absolut atas pergerakan aset Anda bulan ini.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
           <button className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm text-sm font-medium hover:bg-slate-50">Ekspor Laporan</button>
           <button className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-sm text-sm font-medium hover:bg-blue-700">Mulai Opname</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-all hover:shadow-md">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Produk Berjalan</p>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-4xl font-bold text-slate-900 dark:text-white">{stats.products}</p>
            <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-0.5 rounded-full">+12 baru</span>
          </div>
        </div>
        <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-all hover:shadow-md">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Volume Masuk (Pcs)</p>
          <div className="mt-2 flex items-baseline gap-2">
             <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">{stats.stockIn}</p>
          </div>
        </div>
        <div className="p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 transition-all hover:shadow-md">
           <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Volume Keluar (Pcs)</p>
           <div className="mt-2 flex items-baseline gap-2">
              <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">{stats.stockOut}</p>
           </div>
        </div>
        <div className="p-6 shadow-sm border rounded-2xl transition-all relative overflow-hidden bg-gradient-to-br from-red-500 to-rose-600 border-red-400">
          <div className="absolute right-0 top-0 opacity-10">
              <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
          </div>
          <p className="text-sm font-medium text-red-100">Estimasi Rugi Kedaluwarsa</p>
          <div className="mt-2 flex items-baseline">
             <p className="text-3xl font-bold text-white">{stats.lossValue}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Action Queue */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center">
               <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
               Action Queue
            </h2>
            <p className="text-xs text-slate-500 mt-1">Daftar tindakan darurat yang harus diselesaikan hari ini.</p>
          </div>
          <div className="p-5 space-y-3 flex-1">
             {stats.actionQueue.map(q => (
                 <div key={q.id} className={`p-4 rounded-xl border flex gap-3 ${q.priority === 'HIGH' ? 'bg-red-50 border-red-100 dark:bg-red-900/10 dark:border-red-800/30' : 'bg-amber-50 border-amber-100 dark:bg-amber-900/10 dark:border-amber-800/30'}`}>
                    <div className={`mt-0.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${q.priority === 'HIGH' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-amber-500'}`}></div>
                    <p className={`text-sm font-semibold ${q.priority === 'HIGH' ? 'text-red-900 dark:text-red-300' : 'text-amber-900 dark:text-amber-300'}`}>{q.msg}</p>
                 </div>
             ))}
          </div>
        </div>

        {/* Anomaly Center */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center">
               <svg className="w-5 h-5 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
               Anomaly Center
            </h2>
            <p className="text-xs text-slate-500 mt-1">Kejanggalan otomatis terdeteksi dari mesin database.</p>
          </div>
          <div className="p-0 flex-1 overflow-auto">
             <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-700 uppercase">
                    <tr>
                        <th className="px-5 py-3">Pemicu</th>
                        <th className="px-5 py-3">Produk & Batch</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {stats.anomalies.map(ano => (
                        <tr key={ano.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="px-5 py-4">
                                <span className={`px-2 py-1 text-xs font-semibold rounded-md ${ano.type === 'EXPIRED_WITH_STOCK' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300' : 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300'}`}>
                                    {ano.type.replace(/_/g, ' ')}
                                </span>
                            </td>
                            <td className="px-5 py-4">
                                <p className="font-medium text-slate-900 dark:text-white">{ano.product}</p>
                                <p className="text-xs text-slate-500">[{ano.batch}] &rarr; anomali {Math.abs(ano.qty)} qty</p>
                            </td>
                        </tr>
                    ))}
                </tbody>
             </table>
          </div>
        </div>
      </div>
    </div>
  );
}
