import { prisma } from "@/lib/prisma";

async function cleanDatabase() {
  try {
    console.log("Cleaning registrations and payments...");
    
    // Delete all payments first (foreign key dependency)
    await prisma.payment.deleteMany({});
    console.log("✅ Deleted all payments");
    
    // Delete all registrations
    await prisma.registration.deleteMany({});
    console.log("✅ Deleted all registrations");
    
    console.log("✅ Database cleaned successfully!");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error cleaning database:", error);
    process.exit(1);
  }
}

cleanDatabase();
