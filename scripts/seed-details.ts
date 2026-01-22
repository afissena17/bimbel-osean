import { prisma } from "@/lib/prisma";

async function main() {
    console.log("🌱 Seeding Class Schedules and Materials...");

    // 1. Fetch all existing packages
    const packages = await prisma.bimbelPackage.findMany();

    if (packages.length === 0) {
        console.log("❌ No packages found. Please run the main seed script first.");
        return;
    }

    console.log(`Found ${packages.length} packages. Generating data...`);

    // Data Templates
    const schedulesTemplate = {
        TNI: [
            { title: "Matematika Taktis", dayOfWeek: "Senin", startTime: "08:00", endTime: "10:00", instructor: "Budi Santoso, S.Pd", location: "Ruang A1" },
            { title: "Tes Wawasan Kebangsaan", dayOfWeek: "Rabu", startTime: "10:00", endTime: "12:00", instructor: "Dr. Asep Gunawan", location: "Ruang B3" },
            { title: "Fisika Militer", dayOfWeek: "Jumat", startTime: "13:00", endTime: "15:00", instructor: "Siti Aminah, M.Si", location: "Lab Fisika" },
            { title: "Kesamaptaan (Fisik)", dayOfWeek: "Sabtu", startTime: "06:00", endTime: "09:00", instructor: "Kapten Rizki", location: "Lapangan Utama" },
        ],
        POLRI: [
            { title: "Psikotes Presisi", dayOfWeek: "Senin", startTime: "09:00", endTime: "11:00", instructor: "Linda Kartika, M.Psi", location: "Ruang C2" },
            { title: "Bahasa Inggris Polri", dayOfWeek: "Selasa", startTime: "13:00", endTime: "15:00", instructor: "Mr. John Doe", location: "Lab Bahasa" },
            { title: "Pengetahuan Umum", dayOfWeek: "Kamis", startTime: "10:00", endTime: "12:00", instructor: "Drs. Hendro Wibowo", location: "Aula" },
            { title: "Latihan Fisik & Renang", dayOfWeek: "Minggu", startTime: "07:00", endTime: "10:00", instructor: "Pelatih Bambang", location: "Kolam Renang Osean" },
        ],
        KEDINASAN: [
            { title: "Tes Intelegensi Umum (TIU)", dayOfWeek: "Senin", startTime: "08:00", endTime: "10:00", instructor: "Prof. Dr. Suryo", location: "Ruang D1" },
            { title: "Tes Karakteristik Pribadi (TKP)", dayOfWeek: "Rabu", startTime: "10:00", endTime: "12:00", instructor: "Ratna Sari, S.Psi", location: "Ruang D2" },
            { title: "Tes Wawasan Kebangsaan (TWK)", dayOfWeek: "Jumat", startTime: "13:00", endTime: "15:00", instructor: "Bambang Pamungkas, SH", location: "Ruang D3" },
        ],
    };

    const materialsTemplate = {
        TNI: [
            { title: "Modul Matematika Taktis", type: "PDF", url: "https://example.com/modul-mtk.pdf", desc: "Kumpulan rumus cepat dan soal latihan matematika untuk seleksi TNI." },
            { title: "Panduan Tes Fisik TNI", type: "VIDEO", url: "https://youtube.com/watch?v=example", desc: "Video tutorial teknik push-up, sit-up, dan lari yang benar." },
            { title: "Bank Soal Psikotes TNI", type: "LINK", url: "https://drive.google.com/ex-psikotes", desc: "Kumpulan soal psikotes tahun-tahun sebelumnya." },
        ],
        POLRI: [
            { title: "Kamus Sinonim Antonim", type: "PDF", url: "https://example.com/sinonim.pdf", desc: "Daftar kata sinonim antonim yang sering muncul di tes POLRI." },
            { title: "Video Simulasi Wawancara", type: "VIDEO", url: "https://youtube.com/watch?v=polri-interview", desc: "Contoh pertanyaan dan jawaban wawancara seleksi POLRI." },
            { title: "UU Kepolisian RI", type: "LINK", url: "https://hukum.go.id/uu-polri", desc: "Link unduh Undang-Undang Kepolisian terbaru." },
        ],
        KEDINASAN: [
            { title: "Modul SKD Lengkap", type: "PDF", url: "https://example.com/ebook-skd.pdf", desc: "Ebook lengkap materi TIU, TWK, dan TKP." },
            { title: "Video Pembahasan Soal STIS", type: "VIDEO", url: "https://youtube.com/watch?v=stis-math", desc: "Pembahasan soal matematika untuk masuk STIS." },
            { title: "Try Out Online CAT", type: "LINK", url: "https://cat.bkn.go.id/simulasi", desc: "Link simulasi CAT BKN resmi." },
        ],
    };

    // 2. Loop packages and insert data
    for (const pkg of packages) {
        const type = pkg.type as keyof typeof schedulesTemplate;

        if (schedulesTemplate[type]) {
            console.log(`\n📦 Processing ${pkg.name} (${type})...`);

            // Insert Schedules
            for (const schedule of schedulesTemplate[type]) {
                await prisma.classSchedule.create({
                    data: {
                        bimbelPackageId: pkg.id,
                        title: schedule.title,
                        dayOfWeek: schedule.dayOfWeek,
                        startTime: schedule.startTime,
                        endTime: schedule.endTime,
                        instructor: schedule.instructor,
                        location: schedule.location,
                        isActive: true,
                    },
                });
            }
            console.log(`   - Added ${schedulesTemplate[type].length} schedules.`);

            // Insert Materials
            for (const material of materialsTemplate[type]) {
                await prisma.studentMaterial.create({
                    data: {
                        bimbelPackageId: pkg.id,
                        title: material.title,
                        materialType: material.type,
                        fileUrl: material.url,
                        description: material.desc,
                        isPublic: true,
                    },
                });
            }
            console.log(`   - Added ${materialsTemplate[type].length} materials.`);
        }
    }

    console.log("\n✅ Seeding completed! All packages now have schedules and materials.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
