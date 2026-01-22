import { prisma } from "@/lib/prisma";

const MATERIALS = [
    {
        title: "Modul Matematika Dasar",
        description: "Pembahasan lengkap aljabar dan geometri dasar untuk tes akademik.",
        type: "PDF",
        url: "https://example.com/modul-mtk.pdf",
    },
    {
        title: "Video Latihan Fisik Push-up",
        description: "Teknik push-up yang benar untuk tes kesamaptaan.",
        type: "VIDEO",
        url: "https://youtube.com/watch?v=example",
    },
    {
        title: "Soal Tes Wawasan Kebangsaan (TWK)",
        description: "Kumpulan soal latihan TWK beserta kunci jawaban.",
        type: "PDF",
        url: "https://example.com/soal-twk.pdf",
    },
    {
        title: "Panduan Psikotes TNI/POLRI",
        description: "Tips dan trik mengerjakan soal psikotes kecermatan.",
        type: "DOCUMENT",
        url: "https://example.com/panduan-psikotes.docx",
    },
    {
        title: "Video Lari 12 Menit",
        description: "Strategi pacing untuk lari 12 menit agar maksimal.",
        type: "VIDEO",
        url: "https://youtube.com/watch?v=example2",
    },
];

async function main() {
    console.log("📚 Seeding learning materials...");

    // Get packages
    const packages = await prisma.bimbelPackage.findMany();
    if (packages.length === 0) {
        console.error("❌ No packages found. Please run 'npm run db:seed' first.");
        process.exit(1);
    }

    let count = 0;

    for (const pkg of packages) {
        console.log(`Adding materials to: ${pkg.name}`);

        // Determine materials based on package type slightly (optional, but good for realism)
        // For now, just add random mix to all

        for (const mat of MATERIALS) {
            // Check if exists to avoid dupes
            const exists = await prisma.studentMaterial.findFirst({
                where: {
                    bimbelPackageId: pkg.id,
                    title: mat.title
                }
            });

            if (!exists) {
                await prisma.studentMaterial.create({
                    data: {
                        bimbelPackageId: pkg.id,
                        title: mat.title,
                        description: mat.description,
                        materialType: mat.type,
                        fileUrl: mat.url,
                        isPublic: true,
                        uploadedBy: "SYSTEM_SEED"
                    }
                });
                count++;
            }
        }
    }

    console.log(`\n✅ Successfully added ${count} learning materials across ${packages.length} packages.`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
