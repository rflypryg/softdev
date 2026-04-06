# Manajemen Stok Kedaluwarsa - Kelompok 2

Sistem manajemen stok produk dengan tracking tanggal kedaluwarsa untuk UMKM.

## Tech Stack

- **Frontend**: Next.js + Tailwind CSS (JavaScript)
- **Backend**: Node.js + Express.js
- **ORM**: Prisma ORM
- **Database**: PostgreSQL
- **API Testing**: Thunder Client

## Cara Menjalankan

### 1. Clone & Setup

```bash
git clone <repo-url>
cd kelompok2-manajemen-stok-kedaluwarsa
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env sesuai koneksi PostgreSQL kamu
npm install
npx prisma migrate dev --name init
npm run dev
```

Backend berjalan di: `http://localhost:5000`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di: `http://localhost:3000`

## Struktur Folder

```
kelompok2-manajemen-stok-kedaluwarsa/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── index.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── app/
    │   ├── components/
    │   └── lib/
    └── package.json
```

## API Endpoints

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | /api/auth/register | Daftar akun |
| POST | /api/auth/login | Login |
| GET | /api/produk | Daftar produk |
| POST | /api/produk | Tambah produk |
| PUT | /api/produk/:id | Edit produk |
| DELETE | /api/produk/:id | Hapus produk |
| GET | /api/kategori | Daftar kategori |
| GET | /api/supplier | Daftar supplier |
| GET | /api/stok/masuk | Stok masuk |
| GET | /api/stok/keluar | Stok keluar |
