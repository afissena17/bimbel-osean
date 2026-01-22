# SETUP GUIDE - Bimbel OSEAN

Panduan lengkap untuk setup project Bimbel OSEAN di lokal Anda.

## ✅ Checklist Awal

- [ ] Node.js >= 16 terpasang
- [ ] XAMPP atau MySQL Server terpasang
- [ ] Editor Code (VS Code, WebStorm, dll)
- [ ] Git (optional)

## 📋 Langkah-Langkah Setup

### Step 1: Pastikan XAMPP Berjalan

Buka XAMPP Control Panel:

1. **Windows**: Cari "XAMPP Control Panel" di Start Menu
2. Klik "Start" untuk **Apache** dan **MySQL**
3. Tunggu sampai berwarna hijau ✓

Atau gunakan terminal:

```bash
# Buka phpMyAdmin untuk verifikasi
# http://localhost/phpmyadmin
```

### Step 2: Buat Database MySQL

Buka terminal atau phpMyAdmin:

```bash
# Via terminal:
mysql -u root -p
# (tekan Enter jika tidak ada password)

# Jalankan command berikut:
CREATE DATABASE bimbel_osean CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

Atau via **phpMyAdmin**:
1. Buka http://localhost/phpmyadmin
2. Klik tab "Databases"
3. Masukkan nama: `bimbel_osean`
4. Pilih charset: `utf8mb4`
5. Klik "Create"

### Step 3: Setup Project

```bash
# Masuk ke folder project
cd d:\1SENA\bimbel_osean

# Install dependencies
npm install

# Pastikan dependencies berhasil diinstall
npm list
```

### Step 4: Konfigurasi Environment Variables

Buka file `.env.local` dan pastikan sudah benar:

```env
# 🔧 Database Configuration
# Format: mysql://[username]:[password]@[host]:[port]/[database]
# Jika XAMPP tanpa password, gunakan:
DATABASE_URL="mysql://root:@localhost:3306/bimbel_osean"

# 🔐 JWT Secret (untuk authentication)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# 🌐 API URL
NEXT_PUBLIC_API_URL="http://localhost:3000"

# 💳 Midtrans Configuration
# Daftar di https://midtrans.com (gunakan sandbox untuk testing)
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="your-midtrans-client-key"
MIDTRANS_SERVER_KEY="your-midtrans-server-key"

# 👨‍💼 Admin Credentials (untuk login pertama kali)
ADMIN_EMAIL="admin@bimbel.com"
ADMIN_PASSWORD="admin123456"
```

**⚠️ Penting**: Setelah setup, ganti `ADMIN_PASSWORD` dengan password yang aman!

### Step 5: Setup Database Schema

```bash
# Generate Prisma Client
npx prisma generate

# Jalankan migrations (buat schema di database)
npx prisma db push

# Ketika ditanya, pilih "Y" untuk create tables
```

Jika sukses, Anda akan melihat output:

```
✓ Database and JavaScript Client were successfully created!
```

### Step 6: Seed Database (Optional tapi Recommended)

Untuk membuat admin user dan sample data:

```bash
# Install tsx terlebih dahulu
npm install --save-dev tsx

# Jalankan seed script
npm run db:seed
```

Atau manual:

```bash
# Jalankan Prisma Studio untuk input manual
npx prisma studio

# Buka http://localhost:5555 di browser
# Input data secara manual
```

### Step 7: Jalankan Development Server

```bash
# Dari folder project
npm run dev

# Server akan jalan di http://localhost:3000
# Tekan Ctrl+C untuk stop
```

Buka browser: **http://localhost:3000** ✓

## 🔑 Login Credentials

### Admin
```
Email: admin@bimbel.com
Password: admin123456
```

### Test Calon Siswa
```
Email: casis@example.com
Password: casis123456
```

(Buat akun di `/register` halaman untuk test)

## 🧪 Testing dengan Midtrans

Untuk testing pembayaran tanpa perlu daftar akun Midtrans, skip langkah ini atau gunakan dummy data.

Jika ingin test payment flow:

1. Daftar di https://midtrans.com
2. Dapatkan **Client Key** dan **Server Key** dari Sandbox
3. Masukkan ke `.env.local`
4. Test dengan kartu kredit: `4111 1111 1111 1111`

## 📁 Struktur Folder Penting

```
bimbel_osean/
├── src/
│   ├── app/
│   │   ├── api/              # API Routes
│   │   ├── admin/            # Admin pages
│   │   ├── dashboard/        # Calon Siswa dashboard
│   │   ├── login/
│   │   ├── register/
│   │   ├── packages/
│   │   ├── payment/
│   │   ├── registration/
│   │   └── page.tsx          # Homepage
│   ├── lib/                  # Utility functions
│   ├── components/           # React components
│   └── styles/
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.json
├── scripts/
│   └── seed.ts               # Database seeding script
├── .env.local                # Environment variables
├── package.json
└── README.md
```

## 🚀 Halaman-Halaman Utama

| Halaman | URL | Deskripsi |
|---------|-----|-----------|
| Homepage | `/` | Landing page |
| Register | `/register` | Daftar akun calon siswa |
| Login | `/login` | Login untuk calon siswa atau admin |
| Packages | `/packages` | Lihat daftar paket bimbel |
| Registration | `/registration` | Isi formulir pendaftaran |
| Payment | `/payment` | Halaman pembayaran |
| Dashboard | `/dashboard` | Dashboard calon siswa |
| Admin Dashboard | `/admin/dashboard` | Dashboard admin |

## 🔧 Perintah-Perintah Penting

```bash
# Development
npm run dev              # Jalankan dev server

# Build & Run Production
npm run build            # Build project
npm run start            # Run production server

# Database
npm run prisma:migrate   # Update schema ke database
npm run prisma:studio    # Buka Prisma Studio GUI
npm run db:seed          # Seed database dengan data awal

# Lint
npm run lint             # Check code quality
```

## ❌ Troubleshooting

### Error: ECONNREFUSED 127.0.0.1:3306

**Penyebab**: MySQL tidak running atau DATABASE_URL salah

**Solusi**:
```bash
# 1. Pastikan XAMPP MySQL berjalan (warna hijau)
# 2. Cek DATABASE_URL di .env.local
# 3. Jika masih error, coba:
mysql -u root -p -e "SHOW DATABASES;"
```

### Error: "Unknown database 'bimbel_osean'"

**Penyebab**: Database belum dibuat

**Solusi**:
```bash
mysql -u root -p
CREATE DATABASE bimbel_osean CHARACTER SET utf8mb4;
EXIT;
npx prisma db push
```

### Error: JsonWebTokenError

**Penyebab**: Token tidak valid atau JWT_SECRET berubah

**Solusi**:
```bash
# Clear localStorage di browser
# Buka DevTools (F12) > Console, jalankan:
localStorage.clear();

# Refresh halaman
# Login ulang
```

### Midtrans Snap tidak muncul

**Penyebab**: Client Key tidak benar atau salah konfigurasi

**Solusi**:
1. Cek NEXT_PUBLIC_MIDTRANS_CLIENT_KEY di `.env.local`
2. Pastikan key dari Midtrans Sandbox (bukan production)
3. Reload halaman (Ctrl+Shift+R untuk hard refresh)
4. Check console browser (F12 > Console) untuk error

### "Cannot GET /api/..." error

**Penyebab**: API route belum jalan atau path salah

**Solusi**:
```bash
# Restart dev server
npm run dev

# Check URL di browser console
# Verifikasi path di src/app/api/
```

## 📚 Resources & Dokumentasi

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [Midtrans Docs](https://docs.midtrans.com)
- [MySQL Docs](https://dev.mysql.com/doc)
- [Tailwind CSS](https://tailwindcss.com/docs)

## 🆘 Butuh Bantuan?

1. **Check console browser** (F12 > Console) untuk error message
2. **Check terminal** dimana npm run dev berjalan
3. **Restart dev server** (Ctrl+C, kemudian npm run dev)
4. **Clear cache** (Ctrl+Shift+Del) dan reload browser
5. **Check .env.local** untuk typo di konfigurasi

---

**Selamat! Project sudah siap digunakan.** 🎉

Jika ada error, pastikan:
- ✅ Node.js >= 16
- ✅ XAMPP MySQL running
- ✅ Database `bimbel_osean` sudah dibuat
- ✅ `.env.local` sudah benar
- ✅ `npm install` dan `npx prisma db push` sudah berhasil
