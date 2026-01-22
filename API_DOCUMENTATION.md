# API DOCUMENTATION - Bimbel OSEAN

Dokumentasi lengkap untuk semua API endpoints yang tersedia di Bimbel OSEAN.

## Base URL

```
http://localhost:3000/api
```

## Authentication

Semua request yang memerlukan authentication harus menyertakan header:

```
Authorization: Bearer <JWT_TOKEN>
```

Token didapat dari endpoint `/auth/login` atau `/auth/register`.

## Response Format

Semua response dalam format JSON:

### Success Response (200-201)
```json
{
  "message": "Success message",
  "data": { /* data */ }
}
```

### Error Response (400-500)
```json
{
  "error": "Error message",
  "errors": { /* field errors dari validation */ }
}
```

---

## 🔐 Authentication Endpoints

### POST /auth/register
Registrasi akun calon siswa baru.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "081234567890" // optional
}
```

**Response (201):**
```json
{
  "message": "Registrasi berhasil",
  "user": {
    "id": "cuid123",
    "email": "john@example.com",
    "name": "John Doe",
    "role": "CASIS"
  },
  "token": "eyJhbGc..."
}
```

**Errors:**
- `400` - Email sudah terdaftar
- `400` - Password minimal 8 karakter
- `400` - Validasi form gagal

---

### POST /auth/login
Login dengan email dan password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Login berhasil",
  "user": {
    "id": "cuid123",
    "email": "john@example.com",
    "name": "John Doe",
    "role": "CASIS" // atau "ADMIN"
  },
  "token": "eyJhbGc..."
}
```

**Errors:**
- `401` - Email atau password salah

---

## 📋 Registration Endpoints

### POST /registrations
Buat pendaftaran bimbel baru.

**Requirements:**
- Authenticated (CASIS role)

**Request Body:**
```json
{
  "bimbelPackageId": "pkg123",
  "fullName": "John Doe",
  "email": "john@example.com",
  "phone": "081234567890",
  "dateOfBirth": "2005-01-15T00:00:00Z",
  "address": "Jl. Contoh No. 123",
  "city": "Jakarta",
  "province": "DKI Jakarta",
  "zipCode": "12345",
  "currentEducation": "SMA",
  "educationYear": 2024,
  "schoolName": "SMA Negeri 1",
  "averageScore": 85.5, // optional
  "parentName": "Parent Name", // optional
  "parentPhone": "081234567890" // optional
}
```

**Response (201):**
```json
{
  "message": "Pendaftaran berhasil dibuat",
  "registration": {
    "id": "reg123",
    "userId": "user123",
    "fullName": "John Doe",
    "status": "PENDING",
    "registeredAt": "2024-01-15T12:00:00Z",
    "bimbelPackage": { /* package data */ }
  }
}
```

**Errors:**
- `401` - Token diperlukan
- `400` - Validasi form gagal
- `400` - Paket bimbel tidak ditemukan
- `400` - Anda sudah memiliki pendaftaran aktif

---

### GET /registrations
Lihat data pendaftaran user.

**Requirements:**
- Authenticated (CASIS role)

**Response (200):**
```json
{
  "registration": {
    "id": "reg123",
    "fullName": "John Doe",
    "email": "john@example.com",
    "status": "PENDING",
    "registeredAt": "2024-01-15T12:00:00Z",
    "bimbelPackage": { /* package data */ },
    "payments": [ /* payment array */ ]
  }
}
```

**Errors:**
- `401` - Token diperlukan
- `404` - Pendaftaran tidak ditemukan

---

## 👨‍💼 Admin Registration Endpoints

### GET /admin/registrations
Lihat semua pendaftaran (admin only).

**Requirements:**
- Authenticated (ADMIN role)

**Query Parameters:**
```
?status=PENDING    // Filter status: PENDING, VERIFIED, REJECTED
?page=1            // Pagination (default: 1)
?limit=10          // Items per page (default: 10)
```

**Response (200):**
```json
{
  "registrations": [ /* array of registrations */ ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "pages": 5
  }
}
```

---

### GET /admin/registrations/:id
Lihat detail pendaftaran tertentu (admin only).

**Requirements:**
- Authenticated (ADMIN role)

**Response (200):**
```json
{
  "registration": {
    "id": "reg123",
    "fullName": "John Doe",
    "status": "PENDING",
    "user": { /* user data */ },
    "bimbelPackage": { /* package data */ },
    "payments": [ /* payment array */ ]
  }
}
```

---

### PATCH /admin/registrations/:id
Update status pendaftaran (admin only).

**Requirements:**
- Authenticated (ADMIN role)

**Request Body:**
```json
{
  "status": "VERIFIED" // PENDING, VERIFIED, atau REJECTED
}
```

**Response (200):**
```json
{
  "message": "Status pendaftaran berhasil diperbarui",
  "registration": { /* updated registration */ }
}
```

---

## 📦 Package Endpoints

### GET /packages
Lihat semua paket bimbel aktif.

**Query Parameters:**
```
?type=TNI    // Filter tipe: TNI, POLRI, KEDINASAN
```

**Response (200):**
```json
{
  "packages": [
    {
      "id": "pkg123",
      "name": "Paket TNI - 3 Bulan",
      "type": "TNI",
      "description": "...",
      "price": 3000000,
      "durationDays": 90,
      "isActive": true
    }
  ]
}
```

---

### GET /packages/:id
Lihat detail paket tertentu.

**Response (200):**
```json
{
  "bimbelPackage": { /* package data */ }
}
```

---

### POST /packages
Buat paket bimbel baru (admin only).

**Requirements:**
- Authenticated (ADMIN role)

**Request Body:**
```json
{
  "name": "Paket TNI - 3 Bulan",
  "type": "TNI",
  "description": "Paket persiapan seleksi masuk TNI...",
  "price": 3000000,
  "durationDays": 90,
  "startDate": "2024-02-01T00:00:00Z", // optional
  "endDate": "2024-05-01T00:00:00Z", // optional
  "isActive": true
}
```

**Response (201):**
```json
{
  "message": "Paket bimbel berhasil dibuat",
  "bimbelPackage": { /* package data */ }
}
```

---

### PATCH /packages/:id
Update paket bimbel (admin only).

**Requirements:**
- Authenticated (ADMIN role)

**Request Body:**
```json
{
  "price": 3500000,
  "durationDays": 120
  // Field lainnya bersifat optional
}
```

**Response (200):**
```json
{
  "message": "Paket bimbel berhasil diperbarui",
  "bimbelPackage": { /* updated package */ }
}
```

---

### DELETE /packages/:id
Hapus paket bimbel (admin only).

**Requirements:**
- Authenticated (ADMIN role)

**Response (200):**
```json
{
  "message": "Paket bimbel berhasil dihapus"
}
```

---

## 💳 Payment Endpoints

### POST /payments
Buat transaksi pembayaran baru.

**Requirements:**
- Authenticated (CASIS role)
- Harus memiliki registration aktif

**Request Body:**
```
{}
// Sistem akan ambil data dari registration dan paket
```

**Response (201):**
```json
{
  "message": "Transaksi berhasil dibuat",
  "payment": {
    "id": "pay123",
    "snapToken": "eyJhbGc...",
    "amount": 3000000
  }
}
```

**Errors:**
- `401` - Token diperlukan
- `404` - Pendaftaran tidak ditemukan
- `400` - Anda sudah melakukan pembayaran

---

### GET /payments
Lihat riwayat pembayaran user.

**Requirements:**
- Authenticated (CASIS role)

**Response (200):**
```json
{
  "payments": [
    {
      "id": "pay123",
      "amount": 3000000,
      "status": "SUCCESS",
      "createdAt": "2024-01-15T12:00:00Z",
      "paidAt": "2024-01-15T12:30:00Z",
      "registration": { /* registration data */ }
    }
  ]
}
```

---

### POST /payments/webhook
Webhook dari Midtrans untuk update status pembayaran.

**⚠️ Internal Use Only** - Dipanggil oleh Midtrans

**Request Body:**
```json
{
  "order_id": "ORDER-user123-1234567890",
  "status_code": "200",
  "gross_amount": "3000000",
  "signature_key": "...",
  "transaction_status": "settlement",
  "payment_type": "bank_transfer",
  "transaction_id": "..."
}
```

**Response (200):**
```json
{
  "message": "Webhook processed successfully"
}
```

---

## 📊 Status Enum Values

### Registration Status
- `PENDING` - Menunggu verifikasi admin
- `VERIFIED` - Sudah diverifikasi dan dibayar
- `REJECTED` - Ditolak oleh admin

### Payment Status
- `PENDING` - Menunggu pembayaran
- `SUCCESS` - Pembayaran berhasil
- `FAILED` - Pembayaran gagal
- `EXPIRED` - Waktu pembayaran habis

### User Role
- `CASIS` - Calon siswa
- `ADMIN` - Administrator

### Bimbel Type
- `TNI` - Persiapan TNI
- `POLRI` - Persiapan POLRI
- `KEDINASAN` - Persiapan Sekolah Kedinasan

---

## 🧪 Testing dengan cURL

### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Packages
```bash
curl http://localhost:3000/api/packages
```

### Get Registrations (dengan token)
```bash
curl http://localhost:3000/api/registrations \
  -H "Authorization: Bearer eyJhbGc..."
```

---

## 📈 Rate Limiting

Tidak ada rate limiting di development. Untuk production, implement rate limiting berdasarkan kebutuhan.

## 🔒 Security Notes

1. Selalu gunakan HTTPS di production
2. Jangan expose JWT secret
3. Validate dan sanitize semua input
4. Hash password dengan bcryptjs
5. Implement CSRF protection
6. Verify Midtrans signature di webhook

---

## ❓ FAQ

**Q: Bagaimana cara reset password?**
A: Fitur reset password belum diimplementasikan. Dapat ditambahkan dengan email verification.

**Q: Bisakah user mengubah paket setelah daftar?**
A: Tidak, harus membuat pendaftaran baru. Dapat di-improve dengan edit feature.

**Q: Bagaimana jika pembayaran fails?**
A: User dapat membuat payment baru. Sistem tracking terhadap multiple payment attempts.

---

Made with ❤️ for OSEAN Bimbel
