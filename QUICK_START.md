# QUICK START - Bimbel OSEAN

Panduan cepat untuk mulai menggunakan Bimbel OSEAN.

## ⚡ Setup dalam 5 Menit

### Prerequisites
- XAMPP dengan MySQL running ✓
- Node.js >= 16 ✓
- Terminal/Command Prompt ✓

### 1. Setup Database
```bash
# Buka MySQL
mysql -u root -p

# Buat database
CREATE DATABASE bimbel_osean CHARACTER SET utf8mb4;
EXIT;
```

### 2. Install Dependencies
```bash
cd d:\1SENA\bimbel_osean
npm install
```

### 3. Setup Environment
Edit `.env.local`:
```env
DATABASE_URL="mysql://root:@localhost:3306/bimbel_osean"
JWT_SECRET="your-secret-key-here"
NEXT_PUBLIC_API_URL="http://localhost:3000"
NEXT_PUBLIC_MIDTRANS_CLIENT_KEY="your-midtrans-key"
MIDTRANS_SERVER_KEY="your-midtrans-key"
ADMIN_EMAIL="admin@bimbel.com"
ADMIN_PASSWORD="admin123456"
```

### 4. Setup Database Schema
```bash
npx prisma generate
npx prisma db push
```

### 5. Jalankan Server
```bash
npm run dev
```

Buka: http://localhost:3000 ✓

---

## 🎯 Mulai Gunakan

### Login sebagai Admin
- URL: http://localhost:3000/login
- Email: `admin@bimbel.com`
- Password: `admin123456`
- Akses: http://localhost:3000/admin/dashboard

### Daftar sebagai Calon Siswa
- URL: http://localhost:3000/register
- Isi form
- Login
- Lihat paket di /packages
- Daftar di /registration
- Bayar di /payment

---

## 📁 Struktur File Penting

```
src/
├── app/api/                    # API Backend
│   ├── auth/                   # Login & Register
│   ├── registrations/          # Pendaftaran
│   ├── admin/registrations/    # Admin manage
│   ├── packages/               # Paket CRUD
│   └── payments/               # Pembayaran
├── app/                        # Frontend Pages
│   ├── dashboard/              # User dashboard
│   ├── admin/dashboard/        # Admin dashboard
│   ├── login/
│   ├── register/
│   ├── packages/
│   ├── registration/
│   └── payment/
├── lib/                        # Utilities
│   ├── prisma.ts               # Database
│   ├── jwt.ts                  # Auth tokens
│   ├── password.ts             # Hash password
│   ├── validation.ts           # Form validation
│   ├── middleware.ts           # Auth middleware
│   └── midtrans.ts             # Payment gateway
└── components/                 # React components
    └── Navbar.tsx
```

---

## 🔑 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@bimbel.com | admin123456 |

---

## 📝 Main Pages

| Page | URL | Role |
|------|-----|------|
| Home | / | Public |
| Register | /register | Public |
| Login | /login | Public |
| Packages | /packages | Public |
| Registration Form | /registration | CASIS |
| Payment | /payment | CASIS |
| User Dashboard | /dashboard | CASIS |
| Admin Dashboard | /admin/dashboard | ADMIN |
| Registration Detail | /admin/registrations/:id | ADMIN |

---

## 🛠️ Common Commands

```bash
# Development
npm run dev                 # Start dev server

# Database
npm run prisma:generate    # Generate Prisma client
npm run prisma:migrate     # Update schema
npm run prisma:studio      # Open Prisma Studio GUI
npm run db:seed            # Seed initial data

# Production
npm run build              # Build project
npm run start              # Start prod server
```

---

## 🐛 Common Issues

### "connect ECONNREFUSED 127.0.0.1:3306"
```bash
# Start XAMPP MySQL
# Then restart npm run dev
```

### "Unknown database 'bimbel_osean'"
```bash
mysql -u root -p
CREATE DATABASE bimbel_osean CHARACTER SET utf8mb4;
```

### Clear All & Restart
```bash
# Stop npm run dev (Ctrl+C)
rm -r node_modules
npm install
npx prisma db push --force-reset
npm run dev
```

---

## 📚 Learn More

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [Midtrans Docs](https://docs.midtrans.com)
- [Tailwind CSS](https://tailwindcss.com)

---

## 🎉 You're Ready!

Selamat! Sistem sudah siap digunakan.

- Daftar akun calon siswa baru
- Login sebagai admin
- Coba alur pendaftaran dan pembayaran
- Customize sesuai kebutuhan Anda

Happy coding! 🚀
