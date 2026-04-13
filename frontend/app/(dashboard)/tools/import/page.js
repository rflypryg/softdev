'use client';

import { useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';

export default function ImportPage() {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState(null);

  const handleDisplayFile = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleParseAndSubmit = async () => {
    if (!file) return;
    setIsUploading(true);
    setResult(null);

    try {
      // 1. Read file as ArrayBuffer using FileReader
      const arrayBuffer = await file.arrayBuffer();
      
      // 2. Parse using XLSX
      const XLSX = require('xlsx'); // dynamically imported to avoid SSR issues
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      
      // 3. Convert first sheet to JSON
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rawRows = XLSX.utils.sheet_to_json(worksheet);

      if (rawRows.length === 0) {
        throw new Error("Dokumen Excel kosong atau format tidak sesuai.");
      }

      // 4. Map columns to backend expected format
      const formattedRows = rawRows.map((row) => ({
        sku: row['SKU'] || row['sku'] || '',
        name: row['Nama Produk'] || row['name'] || '',
        category: row['Kategori'] || row['category'] || 'Uncategorized',
        qty: parseInt(row['Kuantitas'] || row['qty'] || 0),
        expiryDate: row['Tanggal Kedaluwarsa'] || row['expiryDate'] || null,
        minStock: parseInt(row['Minimal Stok'] || row['minStock'] || 0)
      })).filter(r => r.sku && r.name); // only submit rows with minimal required base info

      if (formattedRows.length === 0) {
         throw new Error("Tidak ada baris data valid yang ditemukan. Pastikan kolom SKU dan Nama Produk wajib diisi.");
      }

      // 5. Send to backend
      const response = await axios.post('http://localhost:5000/api/import/excel', {
        fileName: file.name,
        rows: formattedRows
      }, {
        headers: { Authorization: `Bearer ${Cookies.get('token')}` }
      });
      
      setResult({ type: 'success', data: response.data.summary });
    } catch (err) {
      setResult({ type: 'error', message: err.response?.data?.message || err.message });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-700 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Smart Excel Import</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Impor massal data Master Produk, Kategori, dan Stok Awal dalam 1 kali unggah.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-8 sm:p-12 text-center">
         
         <div className="max-w-lg mx-auto">
             <div className="mb-8 p-6 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-600">
               <svg className="w-16 h-16 text-blue-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
               <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200">Unggah File Excel (.xlsx, .csv)</h3>
               <p className="text-xs text-slate-500 mt-2 mb-6">Pastikan format kolom sesuai dengan template standar sistem. Sistem otomatis merapikan (Normalisasi) kategori yang berantakan mencegah duplikasi.</p>
               
               <input type="file" id="excel-upload" accept=".xlsx, .xls, .csv" className="hidden" onChange={handleDisplayFile} />
               <label htmlFor="excel-upload" className="cursor-pointer inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-medium rounded-xl text-blue-700 bg-blue-100 dark:bg-blue-900/40 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800/60 transition-colors shadow-sm">
                 Pilih File Dokumen
               </label>
             </div>

             {file && (
                <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-xl flex justify-between items-center text-left">
                   <div className="flex items-center">
                     <svg className="w-8 h-8 text-green-500 mr-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                     <div>
                       <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{file.name}</p>
                       <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB • Siap diproses</p>
                     </div>
                   </div>
                   <button onClick={handleParseAndSubmit} disabled={isUploading} className={`px-4 py-2 bg-green-600 text-white shadow rounded-lg text-sm font-medium hover:bg-green-700 flex items-center ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                      {isUploading ? 'Memproses...' : 'Mulai Jalankan Import'}
                   </button>
                </div>
             )}

             {result && result.type === 'success' && (
               <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/30 rounded-xl text-left">
                 <h4 className="text-blue-800 dark:text-blue-300 font-bold mb-2 flex items-center">
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> 
                    Ringkasan Eksekusi Database
                 </h4>
                 <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1 ml-6 list-disc">
                   <li>Baris Berhasil: <strong>{result.data.successRows}</strong> records baru ditambahkan/diupdate.</li>
                   <li>Baris Gagal: <strong>{result.data.failedRows}</strong> records diabaikan (Rollback aktif).</li>
                 </ul>
                 <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-blue-200 dark:border-blue-800">*Log aktivitas ini akan tercatat secara permanen di Audit Trail Admin.</p>
               </div>
             )}

             {result && result.type === 'error' && (
                <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl text-left">
                  <p className="text-sm text-red-800 dark:text-red-400 font-medium">Gagal melakukan import: {result.message}</p>
                  <p className="text-xs text-red-600 dark:text-red-500 mt-1">Keseluruhan baris masuk dibatalkan. Silakan periksa kembali file Excel Anda.</p>
                </div>
             )}
         </div>

      </div>
    </div>
  );
}
