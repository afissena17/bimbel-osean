import { z } from "zod";

// Auth validation
export const registerSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z
    .string()
    .min(6, "Password minimal 6 karakter")
    .min(8, "Password minimal 8 karakter"),
  name: z.string().min(3, "Nama minimal 3 karakter"),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Password diperlukan"),
});

// Registration validation
export const registrationSchema = z.object({
  bimbelPackageId: z.string().min(1, "Pilih paket bimbel"),
  fullName: z.string().min(3, "Nama lengkap minimal 3 karakter"),
  email: z.string().email("Email tidak valid"),
  phone: z.string().min(10, "Nomor telepon minimal 10 digit"),
  dateOfBirth: z.string().refine((date) => !isNaN(Date.parse(date)), "Tanggal lahir tidak valid"),
  address: z.string().min(5, "Alamat minimal 5 karakter"),
  city: z.string().min(2, "Kota minimal 2 karakter"),
  province: z.string().min(2, "Provinsi minimal 2 karakter"),
  zipCode: z.string().regex(/^\d{5}$/, "Kode pos harus 5 digit"),
  currentEducation: z.string().min(2, "Tingkat pendidikan diperlukan"),
  educationYear: z.number().int().min(2000).max(new Date().getFullYear()),
  schoolName: z.string().min(3, "Nama sekolah minimal 3 karakter"),
  averageScore: z.number().min(0).max(100).optional().nullable(),
  parentName: z.string().optional(),
  parentPhone: z.string().optional(),
});

// Bimbel package validation
export const bimbelPackageSchema = z.object({
  name: z.string().min(3, "Nama paket minimal 3 karakter"),
  type: z.enum(["TNI", "POLRI", "KEDINASAN"]),
  description: z.string().min(10, "Deskripsi minimal 10 karakter"),
  price: z.number().int().positive("Harga harus positif"),
  durationDays: z.number().int().positive("Durasi harus positif"),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  isActive: z.boolean().default(true),
});

// Types
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;
export type BimbelPackageInput = z.infer<typeof bimbelPackageSchema>;
