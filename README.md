# Bimbel OSEAN - Website Platform Bimbingan Belajar

Platform fullstack untuk manajemen bimbingan belajar persiapan TNI, POLRI, dan Sekolah Kedinasan.

## Fitur Utama

### Untuk Calon Siswa (CASIS)
- Registrasi dan login akun
- Memilih paket bimbel (TNI, POLRI, Kedinasan)
- Mengisi formulir pendaftaran lengkap
- Melakukan pembayaran online via Midtrans
- Melihat status pendaftaran dan pembayaran
- Dashboard personal

### Untuk Admin
- Login dan autentikasi
- Dashboard dengan overview data
- Manajemen data calon siswa (view, update status)
- Verifikasi pendaftaran
- Manajemen paket bimbel (CRUD)
- Tracking pembayaran

## Tech Stack

- **Frontend**: Next.js 14+ dengan TypeScript dan Tailwind CSS
- **Backend**: Next.js API Routes (App Router)
- **Database**: MySQL (via XAMPP)
- **ORM**: Prisma
- **Authentication**: JWT
- **Payment Gateway**: Midtrans
- **Validation**: Zod

## Prerequisites

- Node.js >= 16
- XAMPP atau MySQL Server
- npm atau yarn

## Instalasi & Setup

### 1. Setup Database MySQL

Pastikan XAMPP sudah berjalan. Buat database baru:

```bash
mysql -u root -p
CREATE DATABASE bimbel_osean CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Konfigurasi Environment Variables

Edit file `.env.local`:

```env
DATABASE_URL="mysql://root:@localhost:3306/bimbel_osean"
JWT_SECRET="your-super-secret-jwt-key-change-this"
NEXT_PUBLIC_API_URL="http://localhost:3000"
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="your-midtrans-client-key"
MIDTRANS_SERVER_KEY="your-midtrans-server-key"
ADMIN_EMAIL="admin@bimbel.com"
ADMIN_PASSWORD="admin123456"
```

### 3. Setup Database Schema

```bash
npm install
npx prisma generate
npx prisma db push
```

### 4. Jalankan Development Server

```bash
npm run dev
```

Akses di `http://localhost:3000`

## Penggunaan

### Login
- **Calon Siswa**: Daftar akun baru di `/register`
- **Admin**: `admin@bimbel.com` / `admin123456` (dari `.env.local`)

### Calon Siswa Flow
1. Daftar di `/register`
2. Lihat paket di `/packages`
3. Isi formulir pendaftaran di `/registration`
4. Lakukan pembayaran di `/payment`
5. Lihat status di `/dashboard`

### Admin Flow
1. Login di `/login`
2. Akses dashboard di `/admin/dashboard`
3. Lihat & update data calon siswa
4. Verifikasi pendaftaran

## API Routes

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/registrations
GET    /api/registrations
GET    /api/admin/registrations
GET    /api/admin/registrations/[id]
PATCH  /api/admin/registrations/[id]
GET    /api/packages
GET    /api/packages/[id]
POST   /api/packages
PATCH  /api/packages/[id]
DELETE /api/packages/[id]
POST   /api/payments
GET    /api/payments
POST   /api/payments/webhook
```

## Database Models

**Users** - Admin dan Calon Siswa
**BimbelPackage** - Paket TNI, POLRI, Kedinasan
**Registration** - Data pendaftaran calon siswa
**Payment** - Transaksi pembayaran
**AuditLog** - Log aktivitas (opsional)

## Troubleshooting

### MySQL Connection Error
- Pastikan XAMPP MySQL berjalan
- Cek DATABASE_URL di `.env.local`

### JWT Error
- Clear localStorage di browser
- Login ulang dengan credentials benar

### Midtrans Tidak Muncul
- Verifikasi NEXT_PUBLIC_MIDTRANS_CLIENT_KEY
- Test dengan kartu: 4111 1111 1111 1111

## Produksi

```bash
npm run build
npm run start
```

Jangan lupa update:
- JWT_SECRET dengan key random yang aman
- DATABASE_URL dengan production database
- Midtrans production keys
- NEXT_PUBLIC_API_URL dengan domain production
- Configure webhook Midtrans ke: `https://yourdomain.com/api/payments/webhook`

---

Made with ❤️ for OSEAN Bimbel

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
