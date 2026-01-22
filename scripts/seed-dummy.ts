import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { RegistrationStatus, PaymentStatus } from "@prisma/client";

const FIRST_NAMES = ["Adi", "Budi", "Citra", "Dewi", "Eko", "Fajar", "Gita", "Hendra", "Indah", "Joko"];
const LAST_NAMES = ["Santoso", "Wijaya", "Putri", "Lestari", "Saputra", "Pratama", "Kusuma", "Sari", "Hidayat", "Nugroho"];
const CITIES = ["Jakarta", "Surabaya", "Bandung", "Medan", "Semarang", "Makassar", "Palembang", "Denpasar"];

async function main() {
    console.log("🌱 Seeding dummy data...");

    // Get packages
    const packages = await prisma.bimbelPackage.findMany();
    if (packages.length === 0) {
        console.error("❌ No packages found. Please run 'npm run db:seed' first.");
        process.exit(1);
    }

    const hashedPassword = await hashPassword("pass1234");
    const createdUsers = [];

    for (let i = 0; i < 10; i++) {
        const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
        const lastName = LAST_NAMES[i % LAST_NAMES.length]; // Use predefined list or randomized
        const name = `${firstName} ${lastName}`; // Deterministic for simplicity
        const email = `dummy${i + 1}@test.com`;

        // Random package
        const pkg = packages[Math.floor(Math.random() * packages.length)];

        // Random status logic
        // 0-4: PENDING (Unpaid)
        // 5-7: VERIFIED (Paid & Verified)
        // 8: REJECTED
        // 9: PENDING (Paid but not verified)
        const rand = Math.random();
        let regStatus: RegistrationStatus = "PENDING";
        let payStatus: PaymentStatus = "PENDING";
        let isPaid = false;

        if (rand < 0.5) {
            // PENDING, UNPAID
            regStatus = "PENDING";
            payStatus = "PENDING";
        } else if (rand < 0.8) {
            // VERIFIED (Paid)
            regStatus = "VERIFIED";
            payStatus = "SUCCESS";
            isPaid = true;
        } else if (rand < 0.9) {
            // REJECTED
            regStatus = "REJECTED";
            payStatus = "FAILED";
        } else {
            // PROCESSED (Paid but waiting verification)
            regStatus = "PENDING";
            payStatus = "SUCCESS";
            isPaid = true;
        }

        // Upsert User
        const user = await prisma.user.upsert({
            where: { email },
            update: {},
            create: {
                email,
                password: hashedPassword,
                name,
                role: "CASIS",
                phone: `0812345678${i}`,
            },
        });

        console.log(`Created user: ${user.email}`);

        // Create Registration
        // Check if registration exists
        let registration = await prisma.registration.findUnique({
            where: { userId: user.id },
        });

        if (!registration) {
            registration = await prisma.registration.create({
                data: {
                    userId: user.id,
                    bimbelPackageId: pkg.id,
                    status: regStatus,
                    fullName: name,
                    email: email,
                    phone: user.phone || "",
                    dateOfBirth: new Date(2000 + i, 0, 1),
                    address: `Jl. Melati No. ${i + 1}`,
                    city: CITIES[i % CITIES.length],
                    province: "Indonesia",
                    zipCode: "12345",
                    currentEducation: "SMA",
                    educationYear: 2023,
                    schoolName: `SMA Bernas ${i + 1}`,
                    averageScore: 80 + i,
                    parentName: `Parent of ${firstName}`,
                    parentPhone: `081111111${i}`,
                },
            });
            console.log(` > Created registration ${regStatus}`);
        }

        // Create Payment if needed
        if (isPaid || payStatus === "PENDING") {
            // Check existing payment
            const existingPayment = await prisma.payment.findFirst({
                where: { registrationId: registration.id },
            });

            if (!existingPayment) {
                await prisma.payment.create({
                    data: {
                        registrationId: registration.id,
                        userId: user.id,
                        amount: pkg.price,
                        status: payStatus,
                        midtransOrderId: `ORDER-DUMMY-${i}-${Date.now()}`,
                        paymentMethod: "bank_transfer",
                        paidAt: isPaid ? new Date() : null,
                    },
                });
                console.log(` > Created payment ${payStatus}`);
            }
        }
        createdUsers.push(user);
    }

    console.log("\n✅ Seeding dummy data completed.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
