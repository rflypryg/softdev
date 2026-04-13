'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { SkeletonTable } from '../../components/Skeleton';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = Cookies.get('token');
        const res = await axios.get('http://localhost:5000/api/categories', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const formatted = res.data.data.map(c => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          productCount: c._count ? c._count.products : 0
        }));
        setCategories(formatted);
      } catch (err) {
        console.error("Failed to fetch categories", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Master Kategori</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Kelompokkan produk Anda untuk pelaporan yang lebih rapi.</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium shadow-sm flex items-center transition-colors">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          Kategori Baru
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-400">
            <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-4 font-semibold">Nama Kategori</th>
                <th className="px-6 py-4 font-semibold">Slug (Sistem)</th>
                <th className="px-6 py-4 font-semibold">Total Item</th>
                <th className="px-6 py-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {isLoading ? (
                <SkeletonTable rows={5} cols={4} />
              ) : (
                categories.map(cat => (
                  <tr key={cat.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{cat.name}</td>
                    <td className="px-6 py-4">
                       <span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded font-mono text-xs">{cat.slug}</span>
                    </td>
                    <td className="px-6 py-4 font-semibold">{cat.productCount} Produk</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-blue-600 dark:text-blue-400 hover:text-blue-800 font-medium">Edit</button>
                    </td>
                  </tr>
                ))
              )}
              {!isLoading && categories.length === 0 && (
                <tr>
                   <td colSpan="4" className="px-6 py-8 text-center text-slate-500">Belum ada kategori terdaftar. Silakan buat atau Import via Excel.</td>
                </tr>
              )}
            </tbody>
          </table>
      </div>
    </div>
  );
}
