# PROJECT OVERVIEW - Bimbel OSEAN

## 📋 Deskripsi Project

**Bimbel OSEAN** adalah platform fullstack untuk manajemen bimbingan belajar persiapan masuk:
- TNI (Tentara Nasional Indonesia)
- POLRI (Kepolisian Negara Republik Indonesia)
- Sekolah Kedinasan

Platform ini menyediakan sistem registrasi online, manajemen calon siswa, dan pembayaran terintegrasi.

## 🎯 Tujuan Project

1. **Digitalisasi Proses Registrasi**: Calon siswa dapat mendaftar secara online tanpa harus datang langsung
2. **Manajemen Data Terpusat**: Admin dapat mengelola data calon siswa dengan mudah
3. **Otomasi Pembayaran**: Integrasi dengan Midtrans untuk pembayaran yang aman dan terpercaya
4. **Real-time Status Tracking**: Calon siswa dapat melihat status pendaftaran dan pembayaran real-time

## 👥 User Roles

### 1. Calon Siswa (CASIS)
**Fitur:**
- ✅ Membuat akun dengan registrasi gratis
- ✅ Memilih paket bimbel (TNI/POLRI/Kedinasan)
- ✅ Mengisi formulir pendaftaran lengkap
- ✅ Melakukan pembayaran online
- ✅ Melihat status pendaftaran dan pembayaran
- ✅ Dashboard personal untuk tracking progress

### 2. Admin
**Fitur:**
- ✅ Login dengan akun admin khusus
- ✅ Dashboard dengan statistik lengkap
- ✅ Melihat semua data calon siswa
- ✅ Memverifikasi atau menolak pendaftaran
- ✅ Manajemen paket bimbel (Create, Read, Update, Delete)
- ✅ Tracking pembayaran
- ✅ Lihat detail lengkap calon siswa

## 🏗️ Arsitektur

### Frontend (Next.js React)
```
Pages (UI)
    ↓
Components (Reusable)
    ↓
Store (localStorage for token)
    ↓
API Calls (fetch)
```

### Backend (Next.js API Routes)
```
API Routes
    ↓
Middleware (Auth validation)
    ↓
Business Logic
    ↓
Prisma ORM
    ↓
MySQL Database
```

### Database (MySQL)
```
Users
  ├── Role: ADMIN / CASIS
  └── Relations: Registration, Payment

BimbelPackage
  ├── Type: TNI / POLRI / KEDINASAN
  └── Relations: Registration

Registration
  ├── Status: PENDING / VERIFIED / REJECTED
  └── Relations: User, BimbelPackage, Payment

Payment
  ├── Status: PENDING / SUCCESS / FAILED
  └── Relations: User, Registration
```

## 🔐 Security

- **Password**: Hash dengan bcryptjs (SALT_ROUNDS: 10)
- **Authentication**: JWT token (7 days expiry)
- **Authorization**: Role-based access control
- **Validation**: Zod untuk client & server validation
- **Database**: Prisma ORM (prevent SQL injection)
- **Payment**: Midtrans signature verification

## 💳 Payment Flow

```
User Login
    ↓
Select Package & Registration
    ↓
Click "Lakukan Pembayaran"
    ↓
API: POST /api/payments
    ↓
Midtrans Snap: Create Transaction
    ↓
Display Snap Widget
    ↓
User Select Payment Method (VA, E-wallet, CC, etc)
    ↓
Complete Payment
    ↓
Midtrans Webhook: POST /api/payments/webhook
    ↓
Update Payment Status
    ↓
Auto Update Registration Status
    ↓
User sees VERIFIED status
```

## 📊 Database Schema

### Users Table
```
├── id (CUID) - Primary Key
├── email (unique)
├── password (hashed)
├── name
├── phone
├── role (ADMIN / CASIS)
├── createdAt, updatedAt
└── Relations: Registration (1:1), Payment (1:M)
```

### BimbelPackage Table
```
├── id (CUID) - Primary Key
├── name
├── type (TNI / POLRI / KEDINASAN)
├── description
├── price (Rp)
├── durationDays
├── isActive
├── createdAt, updatedAt
└── Relations: Registration (1:M)
```

### Registration Table
```
├── id (CUID) - Primary Key
├── userId (FK)
├── bimbelPackageId (FK)
├── status (PENDING / VERIFIED / REJECTED)
├── Full Name, Email, Phone
├── Date of Birth
├── Address, City, Province, ZipCode
├── Education Info (Level, Year, School, Score)
├── Parent Info (Name, Phone)
├── registeredAt, verifiedAt, updatedAt
└── Relations: User (M:1), BimbelPackage (M:1), Payment (1:M)
```

### Payment Table
```
├── id (CUID) - Primary Key
├── registrationId (FK)
├── userId (FK)
├── amount (Rp)
├── status (PENDING / SUCCESS / FAILED)
├── midtransOrderId (unique)
├── midtransTransactionId
├── snapToken
├── paymentMethod
├── createdAt, updatedAt, paidAt
└── Relations: Registration (M:1), User (M:1)
```

## 🚀 Deployment Checklist

### Before Going Live

- [ ] Update JWT_SECRET dengan key yang aman
- [ ] Update DATABASE_URL ke production database
- [ ] Setup Midtrans production keys (bukan sandbox)
- [ ] Configure NEXT_PUBLIC_API_URL ke domain production
- [ ] Setup SSL certificate (HTTPS)
- [ ] Configure environment variables di hosting
- [ ] Setup database backup strategy
- [ ] Configure logging & monitoring
- [ ] Setup email notifications (optional)
- [ ] Security audit & penetration testing

### Infrastructure

- **Hosting**: Vercel, Railway, Render, atau VPS
- **Database**: Managed MySQL (AWS RDS, Digital Ocean, PlanetScale)
- **Storage**: Cloud storage untuk file uploads (optional)
- **Monitoring**: Sentry, LogRocket, atau DataDog

## 📈 Future Enhancements

### Phase 2
- [ ] Email verification untuk registration
- [ ] Password reset functionality
- [ ] Admin dashboard analytics & reporting
- [ ] Export data (CSV, PDF)
- [ ] Email notifications untuk status updates
- [ ] WhatsApp notifications (via WhatsApp Business API)
- [ ] File upload untuk dokumen calon siswa

### Phase 3
- [ ] Sistem ranking/leaderboard calon siswa
- [ ] Video learning materials
- [ ] Mock test/Try out online
- [ ] Progress tracking untuk setiap user
- [ ] Admin user management (create, edit, delete admin)
- [ ] Audit logs untuk semua admin actions

### Phase 4
- [ ] Mobile app (React Native)
- [ ] Live chat support
- [ ] Student portal dengan learning resources
- [ ] Payment history dan invoice
- [ ] Two-factor authentication (2FA)
- [ ] Social login (Google, Facebook)

## 🤝 Contributing

Project ini open source. Kontribusi welcome dengan:
1. Fork repository
2. Create feature branch
3. Commit changes
4. Push ke branch
5. Create Pull Request

## 📜 License

MIT License - Free untuk digunakan dan dimodifikasi.

## 📞 Support

Untuk pertanyaan atau bug report:
- Create issue di GitHub
- Email: support@bimbel-osean.com
- WhatsApp: [Add WhatsApp contact]

## 👨‍💻 Tech Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | Next.js | 14.x |
| Styling | Tailwind CSS | 4.x |
| Backend | Next.js API Routes | 14.x |
| Language | TypeScript | 5.x |
| Database | MySQL | 8.x |
| ORM | Prisma | 5.x |
| Auth | JWT | - |
| Password | bcryptjs | 3.x |
| Validation | Zod | 4.x |
| Payment | Midtrans | SDK |
| HTTP Client | Axios | 1.x |

## 📊 Project Statistics

- **Total Files**: 50+
- **Lines of Code**: 5000+
- **API Endpoints**: 15+
- **Database Tables**: 5
- **React Components**: 10+
- **Pages**: 10+

## ⏱️ Development Timeline

| Phase | Duration | Status |
|-------|----------|--------|
| Setup & Init | 1 week | ✅ Done |
| Backend API | 2 weeks | ✅ Done |
| Frontend Pages | 2 weeks | ✅ Done |
| Testing & QA | 1 week | ⏳ Pending |
| Deployment | 1 week | ⏳ Pending |

---

Made with ❤️ by OSEAN Development Team
