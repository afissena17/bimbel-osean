import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

async function main() {
  console.log("Creating initial admin user...");

  const adminEmail = process.env.ADMIN_EMAIL || "admin@bimbel.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123456";

  // Check if admin already exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log("Admin user already exists");
    return;
  }

  // Create admin user
  const hashedPassword = await hashPassword(adminPassword);

  const admin = await prisma.user.create({
    data: {
      email: adminEmail,
      password: hashedPassword,
      name: "Administrator",
      role: "ADMIN",
    },
  });

  console.log("✅ Admin user created successfully");
  console.log(`Email: ${admin.email}`);
  console.log(`Password: ${adminPassword}`);

  // Create sample bimbel packages
  console.log("\nCreating sample bimbel packages...");

  const packages = await Promise.all([
    prisma.bimbelPackage.create({
      data: {
        name: "Paket TNI - 3 Bulan",
        type: "TNI",
        description:
          "Paket persiapan seleksi masuk TNI dengan durasi 3 bulan. Mencakup latihan soal, try out, dan bimbingan langsung.",
        price: 3000000,
        durationDays: 90,
        isActive: true,
      },
    }),
    prisma.bimbelPackage.create({
      data: {
        name: "Paket TNI - 6 Bulan",
        type: "TNI",
        description: "Paket persiapan seleksi masuk TNI dengan durasi 6 bulan.",
        price: 5000000,
        durationDays: 180,
        isActive: true,
      },
    }),
    prisma.bimbelPackage.create({
      data: {
        name: "Paket POLRI - 3 Bulan",
        type: "POLRI",
        description:
          "Paket persiapan seleksi masuk POLRI dengan durasi 3 bulan.",
        price: 3000000,
        durationDays: 90,
        isActive: true,
      },
    }),
    prisma.bimbelPackage.create({
      data: {
        name: "Paket POLRI - 6 Bulan",
        type: "POLRI",
        description:
          "Paket persiapan seleksi masuk POLRI dengan durasi 6 bulan.",
        price: 5000000,
        durationDays: 180,
        isActive: true,
      },
    }),
    prisma.bimbelPackage.create({
      data: {
        name: "Paket Kedinasan - 3 Bulan",
        type: "KEDINASAN",
        description:
          "Paket persiapan seleksi masuk Sekolah Kedinasan dengan durasi 3 bulan.",
        price: 2500000,
        durationDays: 90,
        isActive: true,
      },
    }),
    prisma.bimbelPackage.create({
      data: {
        name: "Paket Kedinasan - 6 Bulan",
        type: "KEDINASAN",
        description:
          "Paket persiapan seleksi masuk Sekolah Kedinasan dengan durasi 6 bulan.",
        price: 4000000,
        durationDays: 180,
        isActive: true,
      },
    }),
  ]);

  console.log(`✅ Created ${packages.length} bimbel packages`);

  console.log("\n✅ Database seeding completed successfully!");
  console.log("\nYou can now login with:");
  console.log(`Email: ${adminEmail}`);
  console.log(`Password: ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  });
