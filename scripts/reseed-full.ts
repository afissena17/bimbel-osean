import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { RegistrationStatus, PaymentStatus } from "@prisma/client";

// --- CONSTANTS ---
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@bimbel.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123456";

// Dummy Data Arrays
const INSTRUCTORS = ["Kapten Budi", "Coach Santoso", "Dr. Rina", "Lettu Andi", "Peltu Jarwo", "Coach Hendra", "Ibu Sri (Inggris)", "Pak Tono (MTK)"];
const LOCATIONS = ["Lapangan Utama", "Kelas A", "Kelas B", "Kolam Renang Tirta", "GOR Osean"];
const ACADEMIC_SUBJECTS = ["Matematika", "Bahasa Inggris", "Tes Wawasan Kebangsaan (TWK)", "Tes Intelegensi Umum (TIU)", "Tes Karakteristik Pribadi (TKP)", "Psikotes"];

const FIRST_NAMES = ["Adi", "Budi", "Citra", "Dewi", "Eko", "Fajar", "Gita", "Hendra", "Indah", "Joko"];
const LAST_NAMES = ["Santoso", "Wijaya", "Putri", "Lestari", "Saputra", "Pratama", "Kusuma", "Sari", "Hidayat", "Nugroho"];

// --- HELPER FUNCTIONS ---
function getRandom(arr: any[]) {
    return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
    console.log("🚀 Starting Full Reseed Process...");

    // 1. CLEAN DATABASE
    console.log("🧹 Cleaning database...");
    await prisma.studentMaterial.deleteMany({});
    await prisma.classSchedule.deleteMany({});
    await prisma.payment.deleteMany({});
    await prisma.registration.deleteMany({});
    await prisma.user.deleteMany({
        where: { NOT: { email: ADMIN_EMAIL } } // Keep admin for safety, or optional
    });
    // Actually, let's just ensure Admin exists, maybe verify password matches

    // 2. CREATE ADMIN (if not exists)
    console.log("👤 Ensuring Admin user...");
    const hashedPassword = await hashPassword(ADMIN_PASSWORD);
    const admin = await prisma.user.upsert({
        where: { email: ADMIN_EMAIL },
        update: { password: hashedPassword },
        create: {
            email: ADMIN_EMAIL,
            password: hashedPassword,
            name: "Administrator",
            role: "ADMIN",
        },
    });

    // 3. CREATE PACKAGES
    console.log("📦 Seeding Packages...");
    // Clear existing packages first to avoid duplicates if names changed
    await prisma.bimbelPackage.deleteMany({});

    const packagesData = [
        { type: "TNI", name: "Paket TNI - 3 Bulan", price: 3000000, desc: "Persiapan lengkap TNI 3 bulan." },
        { type: "TNI", name: "Paket TNI - 6 Bulan", price: 5000000, desc: "Persiapan intensif TNI 6 bulan." },
        { type: "POLRI", name: "Paket POLRI - 3 Bulan", price: 3000000, desc: "Persiapan lengkap POLRI 3 bulan." },
        { type: "POLRI", name: "Paket POLRI - 6 Bulan", price: 5000000, desc: "Persiapan intensif POLRI 6 bulan." },
        { type: "KEDINASAN", name: "Paket Kedinasan - 3 Bulan", price: 2500000, desc: "Fokus STAN/IPDN 3 bulan." },
        { type: "KEDINASAN", name: "Paket Kedinasan - 6 Bulan", price: 4000000, desc: "Fokus STAN/IPDN 6 bulan." },
    ] as const;

    const packages = [];
    for (const p of packagesData) {
        const pkg = await prisma.bimbelPackage.create({
            data: {
                name: p.name,
                type: p.type,
                description: p.desc,
                price: p.price,
                durationDays: p.name.includes("6") ? 180 : 90,
                isActive: true
            }
        });
        packages.push(pkg);
    }

    // 4. GENERATE SCHEDULES (The complex part)
    console.log("📅 Generating Schedules...");
    const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]; // Minggu off

    // Logic: 
    // - Physical (Samapta A/B/C): Mon-Sat mornings (06:00-08:00)
    // - Swimming: Saturday morning only (07:00-09:00), replaces Physical on Sat? Or extra? Let's say specific slot.
    // - Academic: Mon-Fri (09:00 - 16:00) full day.

    for (const pkg of packages) {
        // A. Physical Training (Every Day Mon-Sat except if Swimming day)
        for (const day of DAYS) {
            if (day === "Sabtu") {
                // Saturday: Swimming
                await prisma.classSchedule.create({
                    data: {
                        bimbelPackageId: pkg.id,
                        title: "Latihan Renang",
                        description: "Teknik gaya dada dan bebas ketahanan.",
                        dayOfWeek: day,
                        startTime: "07:00",
                        endTime: "10:00",
                        instructor: "Coach Santoso (Renang)",
                        location: "Kolam Renang Tirta"
                    }
                });
            } else {
                // Mon-Fri: Samapta A/B/C
                // Rotate types based on day to vary it
                const samaptaType = day === "Senin" || day === "Kamis" ? "A (Lari 12 Menit)" : day === "Selasa" || day === "Jumat" ? "B (Pull/Push/Sit Up)" : "C (Shuttle Run)";

                await prisma.classSchedule.create({
                    data: {
                        bimbelPackageId: pkg.id,
                        title: `Binjas Samapta ${samaptaType}`,
                        description: "Latihan fisik rutin pagi hari.",
                        dayOfWeek: day,
                        startTime: "06:00",
                        endTime: "08:00",
                        instructor: getRandom(["Kapten Budi", "Lettu Andi", "Peltu Jarwo"]),
                        location: "Lapangan Utama"
                    }
                });
            }
        }

        // B. Academic Classes (Mon-Fri, Full Day)
        // Slots: 09:00-11:00, 13:00-15:00
        const ACADEMIC_DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
        let subjectIndex = 0;

        for (const day of ACADEMIC_DAYS) {
            // Morning Slot
            await prisma.classSchedule.create({
                data: {
                    bimbelPackageId: pkg.id,
                    title: `Materi: ${ACADEMIC_SUBJECTS[subjectIndex % ACADEMIC_SUBJECTS.length]}`,
                    description: "Pendalaman materi akademik dan pembahasan soal.",
                    dayOfWeek: day,
                    startTime: "09:00",
                    endTime: "11:30",
                    instructor: getRandom(["Pak Tono", "Ibu Sri", "Dr. Rina"]),
                    location: "Kelas A"
                }
            });
            subjectIndex++;

            // Afternoon Slot
            await prisma.classSchedule.create({
                data: {
                    bimbelPackageId: pkg.id,
                    title: `Materi: ${ACADEMIC_SUBJECTS[subjectIndex % ACADEMIC_SUBJECTS.length]}`,
                    description: "Latihan soal intensif.",
                    dayOfWeek: day,
                    startTime: "13:00",
                    endTime: "15:30",
                    instructor: getRandom(["Pak Tono", "Ibu Sri", "Dr. Rina"]),
                    location: "Kelas B"
                }
            });
            subjectIndex++;
        }
    }

    // 5. SEED DUMMY STUDENTS (10 Users)
    console.log("👥 Seeding 10 Dummy Students...");
    const studentPass = await hashPassword("pass1234");

    for (let i = 0; i < 10; i++) {
        const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
        const lastName = LAST_NAMES[i % LAST_NAMES.length];
        const name = `${firstName} ${lastName}`;
        const email = `dummy${i + 1}@test.com`;

        // Create User
        const user = await prisma.user.create({
            data: {
                email,
                name,
                password: studentPass,
                role: "CASIS",
                phone: `0812345678${i}`
            }
        });

        // Determine Status
        const rand = Math.random();
        let status: RegistrationStatus = "PENDING";
        let paid = false;
        if (rand > 0.3) { status = "VERIFIED"; paid = true; } // 70% Verified
        else if (rand > 0.1) { status = "PENDING"; paid = true; } // 20% Paid but Pending
        else { status = "PENDING"; paid = false; } // 10% Just Registered

        // Pick Random Package
        const pkg = getRandom(packages);

        // Create Registration
        const reg = await prisma.registration.create({
            data: {
                userId: user.id,
                bimbelPackageId: pkg.id,
                status: status,
                fullName: name,
                email: email,
                phone: user.phone || "",
                dateOfBirth: new Date(2002, 5, 15),
                address: `Jl. Dummy No. ${i}`,
                city: "Jakarta",
                province: "DKI Jakarta",
                zipCode: "12345",
                currentEducation: "SMA",
                educationYear: 2020,
                schoolName: "SMA N 1 Jakarta",
                parentName: "Orang Tua",
                parentPhone: "0899999",
                verifiedAt: status === "VERIFIED" ? new Date() : null
            }
        });

        // Create Payment if paid
        if (paid) {
            await prisma.payment.create({
                data: {
                    registrationId: reg.id,
                    userId: user.id,
                    amount: pkg.price,
                    status: "SUCCESS",
                    midtransOrderId: `ORDER-${Date.now()}-${i}`,
                    paymentMethod: "bank_transfer",
                    paidAt: new Date()
                }
            });
        }
    }

    // 6. SEED MATERIALS
    console.log("📚 Seeding materials...");
    const MATERIALS = [
        { title: "Modul Matematika Dasar", type: "PDF", url: "https://example.com/math.pdf" },
        { title: "Video Push-Up Benar", type: "VIDEO", url: "https://youtube.com/watch?v=abc" },
        { title: "Soal TWK 2024", type: "PDF", url: "https://example.com/twk.pdf" },
        { title: "Tips Psikotes", type: "DOCUMENT", url: "https://example.com/psiko.docx" }
    ];

    for (const pkg of packages) {
        for (const mat of MATERIALS) {
            await prisma.studentMaterial.create({
                data: {
                    bimbelPackageId: pkg.id,
                    title: mat.title,
                    description: "Materi belajar harian.",
                    materialType: mat.type,
                    fileUrl: mat.url,
                    isPublic: true,
                    uploadedBy: "SYSTEM"
                }
            });
        }
    }


    // 7. SEED TRYOUTS & QUESTIONS (CAT System)
    console.log("📝 Seeding CAT Tryouts & Realistic Questions...");

    // Helper to create questions
    const createQuestions = async (tryoutId: string, questions: any[]) => {
        for (const q of questions) {
            await prisma.question.create({
                data: {
                    tryoutId: tryoutId,
                    text: q.text,
                    options: q.options, // Array of strings
                    correctAnswer: q.correctAnswer,
                    points: q.points
                }
            });
        }
    };

    // A. TIU (Tes Intelegensi Umum) - Expanded
    const tiuTryout = await prisma.tryout.create({
        data: {
            title: "Tryout TIU SKD 2024 - Paket Lengkap",
            description: "Simulasi Tes Intelegensi Umum standar BKN (30 Soal).",
            duration: 35,
            category: "TIU",
            questions: {
                create: [
                    // VERBAL - Sinonim/Antonim/Analogi
                    { text: "Sinonim: INSOMNIA", options: ["Tidur nyenyak", "Sulit tidur", "Mimpi buruk", "Bangun pagi", "Lupa ingatan"], correctAnswer: "Sulit tidur", points: 5 },
                    { text: "Sinonim: BONAFIDE", options: ["Jujur", "Terpercaya", "Kaya", "Hebat", "Surat berharga"], correctAnswer: "Terpercaya", points: 5 },
                    { text: "Antonim: EKLEKTIK", options: ["Radikal", "Spiritual", "Tidak pilih-pilih", "Terpilih", "Eksklusif"], correctAnswer: "Tidak pilih-pilih", points: 5 },
                    { text: "Antonim: CANGGIH", options: ["Modern", "Baru", "Sederhana", "Kuno", "Antik"], correctAnswer: "Sederhana", points: 5 },
                    { text: "Analogi: MOBIL : BENSIN", options: ["Sapi : Rumput", "Pesawat : Propeler", "Manusia : Makanan", "Lampu : Minyak", "Penyakit : Virus"], correctAnswer: "Manusia : Makanan", points: 5 },
                    { text: "Analogi: KERING : LEMBAB", options: ["Gelap : Remang", "Cahaya : Terang", "Panas : Basah", "Siang : Malam", "Surya : Mentari"], correctAnswer: "Gelap : Remang", points: 5 }, // Intensitas berkurang

                    // NUMERIK - Deret & Berhitung
                    { text: "Jika a = 5 dan b = 2, maka nilai dari a² - b² adalah...", options: ["21", "29", "23", "27", "25"], correctAnswer: "21", points: 5 },
                    { text: "0.25 x 440 = ...", options: ["100", "110", "120", "88", "105"], correctAnswer: "110", points: 5 },
                    { text: "Deret: 2, 4, 8, 16, ..., ...", options: ["32, 64", "24, 32", "30, 60", "32, 60", "20, 40"], correctAnswer: "32, 64", points: 5 },
                    { text: "Deret: 1, 1, 2, 3, 5, 8, ...", options: ["12", "13", "14", "15", "11"], correctAnswer: "13", points: 5 },
                    { text: "Deret: 9, 9, 9, 6, 9, 3, ...", options: ["9, 0", "9, 1", "6, 0", "3, 0", "1, 1"], correctAnswer: "9, 0", points: 5 },

                    // LOGIKA & PENALARAN
                    { text: "Semua pegawai negeri adalah abdi negara. Sebagian abdi negara hidup sejahtera. Kesimpulan yang paling tepat adalah...", options: ["Semua pegawai negeri hidup sejahtera", "Semua abdi negara adalah pegawai negeri", "Sebagian pegawai negeri hidup sejahtera", "Sebagian abdi negara bukan pegawai negeri", "Tidak dapat ditarik kesimpulan tidak langsung"], correctAnswer: "Tidak dapat ditarik kesimpulan tidak langsung", points: 5 },
                    { text: "Jika hujan maka tanah basah. Tanah tidak basah.", options: ["Tidak hujan", "Hujan rintik", "Tanah kering", "Mungkin hujan", "Salah semua"], correctAnswer: "Tidak hujan", points: 5 },
                    { text: "Semua dokter bisa menyuntik. Pak Budi seorang dokter.", options: ["Pak Budi bisa menyuntik", "Pak Budi belum tentu bisa menyuntik", "Pak Budi tidak bisa menyuntik", "Hanya dokter yang bisa menyuntik", "Pak Budi dokter spesialis"], correctAnswer: "Pak Budi bisa menyuntik", points: 5 },
                    { text: "Lampu merah menyala, semua kendaraan berhenti. Motor A berjalan terus.", options: ["Motor A melanggar lalu lintas", "Lampu merah rusak", "Motor A kendaraan prioritas", "Tidak dapat disimpulkan", "Motor A tidak punya rem"], correctAnswer: "Motor A melanggar lalu lintas", points: 5 }
                ]
            }
        }
    });

    // B. TWK (Tes Wawasan Kebangsaan) - Expanded
    const twkTryout = await prisma.tryout.create({
        data: {
            title: "Tryout TWK SKD 2024 - Pendalaman Materi",
            description: "Tes Wawasan Kebangsaan: Sejarah, UUD 1945, Pancasila, Integritas.",
            duration: 35,
            category: "TWK",
            questions: {
                create: [
                    // PANCASILA & UUD 45
                    { text: "Sidang BPUPKI pertama dilaksanakan pada tanggal...", options: ["29 Mei - 1 Juni 1945", "10 - 17 Juli 1945", "18 Agustus 1945", "2 Mei 1945", "1 Juni 1945"], correctAnswer: "29 Mei - 1 Juni 1945", points: 5 },
                    { text: "Lambang negara Garuda Pancasila diatur dalam UUD 1945 pasal...", options: ["34", "35", "36A", "36B", "37"], correctAnswer: "36A", points: 5 },
                    { text: "Lagu Kebangsaan Indonesia Raya diatur dalam pasal...", options: ["35", "36", "36A", "36B", "36C"], correctAnswer: "36B", points: 5 },
                    { text: "Amandemen UUD 1945 yang pertama kali dilakukan pada tahun...", options: ["1998", "1999", "2000", "2001", "2002"], correctAnswer: "1999", points: 5 },
                    { text: "Nilai Praksis Pancasila sila ke-5 adalah...", options: ["Menghormati hak orang lain", "Beribadah sesuai agama", "Rela berkorban", "Musyawarah mufakat", "Cinta tanah air"], correctAnswer: "Menghormati hak orang lain", points: 5 },

                    // SEJARAH
                    { text: "Kata 'Indonesia' pertama kali diperkenalkan oleh...", options: ["Soekarno", "Moh. Hatta", "Ki Hajar Dewantara", "James Richardson Logan", "Douwes Dekker"], correctAnswer: "James Richardson Logan", points: 5 },
                    { text: "Organisasi pergerakan nasional pertama adalah...", options: ["Sarekat Islam", "Indische Partij", "Budi Utomo", "PNI", "Taman Siswa"], correctAnswer: "Budi Utomo", points: 5 },
                    { text: "Dekrit Presiden 5 Juli 1959 menandai berlakunya kembali...", options: ["UUDS 1950", "UUD 1945", "Konstitusi RIS", "Piagam Jakarta", "UUD 1945 Amandemen"], correctAnswer: "UUD 1945", points: 5 },

                    // INTEGRITAS & BELA NEGARA
                    { text: "Sikap jujur, berani, bijaksana, dan bertanggung jawab merupakan ciri dari...", options: ["Nasionalisme", "Patriotisme", "Integritas", "Ketuhanan", "Kemanusiaan"], correctAnswer: "Integritas", points: 5 },
                    { text: "Ancaman militer yang membahayakan kedaulatan negara disebut...", options: ["Invasi", "Sabotase", "Spionase", "Agresi", "Pelanggaran wilayah"], correctAnswer: "Agresi", points: 5 },
                    { text: "Ikut serta dalam usaha pertahanan dan keamanan negara adalah hak dan kewajiban...", options: ["Tentara", "Polisi", "Pemerintah", "Presiden", "Tiap-tiap warga negara"], correctAnswer: "Tiap-tiap warga negara", points: 5 }
                ]
            }
        }
    });

    // C. Mixed Full Tryout (Simulasi Lengkap) - Expanded
    const fullTryout = await prisma.tryout.create({
        data: {
            title: "Simulasi Akbar CPNS/Kedin 2024",
            description: "Gabungan TIU, TWK, dan TKP (35 Soal).",
            duration: 60,
            category: "SKD",
            questions: {
                create: [
                    // --- TIU (5 Soal) ---
                    { text: "Lawan kata dari 'ABADI' adalah...", options: ["Kekal", "Sementara", "Lama", "Tetap", "Kuat"], correctAnswer: "Sementara", points: 5 },
                    { text: "1, 3, 6, 10, 15, ...", options: ["20", "21", "22", "23", "24"], correctAnswer: "21", points: 5 },
                    { text: "Semua A adalah B. Sebagian B adalah C.", options: ["Semua A adalah C", "Sebagian A adalah C", "Semua C adalah A", "Sebagian C adalah A", "Tidak dapat ditarik kesimpulan"], correctAnswer: "Tidak dapat ditarik kesimpulan", points: 5 },
                    { text: "Jika P maka Q. Jika Q maka R.", options: ["Jika P maka R", "Jika R maka P", "Jika Q maka P", "Jika tidak R maka P", "Salah semua"], correctAnswer: "Jika P maka R", points: 5 },
                    { text: "Ayam : Berkokok = Harimau : ...", options: ["Mengaum", "Menggonggong", "Meringkik", "Menyengat", "Mengeong"], correctAnswer: "Mengaum", points: 5 },

                    // --- TWK (5 Soal) ---
                    { text: "Pasal 1 ayat 1 UUD 1945 berbunyi...", options: ["Negara Indonesia adalah Negara Kesatuan, yang berbentuk Republik.", "Kedaulatan berada di tangan rakyat.", "Negara Indonesia adalah negara hukum.", "Presiden dibantu oleh menteri-menteri.", "Setiap warga negara berhak mendapat pendidikan."], correctAnswer: "Negara Indonesia adalah Negara Kesatuan, yang berbentuk Republik.", points: 5 },
                    { text: "Lembaga legislatif di Indonesia adalah...", options: ["DPR, DPD, MPR", "Presiden dan Wakil", "MA, MK, KY", "BPK", "KPK"], correctAnswer: "DPR, DPD, MPR", points: 5 },
                    { text: "Proklamasi kemerdekaan Indonesia dibacakan di...", options: ["Jalan Pegangsaan Timur 56", "Rengasdengklok", "Istana Merdeka", "Lapangan Ikada", "Gedung Sate"], correctAnswer: "Jalan Pegangsaan Timur 56", points: 5 },
                    { text: "Tiga tokoh yang mengusulkan dasar negara adalah...", options: ["Soekarno, Hatta, Syahrir", "Soekarno, Soepomo, M. Yamin", "Soekarno, Hatta, Soedirman", "Soepomo, M. Yamin, Ahmad Soebardjo", "M. Yamin, Agus Salim, Soekarno"], correctAnswer: "Soekarno, Soepomo, M. Yamin", points: 5 },
                    { text: "Bendera Negara Indonesia adalah...", options: ["Sang Merah Putih", "Sang Saka Merah Putih", "Merah Putih", "Dwi Warna", "Garuda Pancasila"], correctAnswer: "Sang Merah Putih", points: 5 },

                    // --- TKP (Tes Karakteristik Pribadi - Scoring 1-5 sim) ---
                    // Note: In real CPNS TKP has 1-5 scale. Here we simplify to 5 points for 'best' answer for simplicity of this system version.
                    {
                        text: "Atasan anda memberikan tugas mendadak saat anda akan pulang kantor...",
                        options: [
                            "Mengerjakan dengan kesal",
                            "Pulang dan mengerjakan besok",
                            "Menolak karena sudah jam pulang",
                            "Mengerjakan dengan tuntas baru pulang", // Best
                            "Meminta orang lain mengerjakan"
                        ],
                        correctAnswer: "Mengerjakan dengan tuntas baru pulang",
                        points: 5
                    },
                    {
                        text: "Rekan kerja anda berkonflik di kantor. Sikap anda...",
                        options: [
                            "Masa bodoh",
                            "Memihak teman dekat",
                            "Melaporkan ke atasan",
                            "Mencoba menengahi dan mendamaikan", // Best
                            "Ikut memanaskan suasana"
                        ],
                        correctAnswer: "Mencoba menengahi dan mendamaikan",
                        points: 5
                    },
                    {
                        text: "Anda ditempatkan di daerah terpencil yang minim fasilitas...",
                        options: [
                            "Minta pindah segera",
                            "Bekerja malas-malasan",
                            "Menerima dan berusaha beradaptasi serta berinovasi", // Best
                            "Sering bolos ke kota",
                            "Mengeluh di media sosial"
                        ],
                        correctAnswer: "Menerima dan berusaha beradaptasi serta berinovasi",
                        points: 5
                    },
                    {
                        text: "Pelayanan publik yang baik menurut anda adalah...",
                        options: [
                            "Sesuai SOP kaku",
                            "Cepat, ramah, dan solutif", // Best
                            "Biasa saja asal selesai",
                            "Menunggu antrian sepi",
                            "Melayani keluarga dulu"
                        ],
                        correctAnswer: "Cepat, ramah, dan solutif",
                        points: 5
                    },
                    {
                        text: "Inovasi dalam bekerja bagi anda adalah...",
                        options: [
                            "Beban tambahan",
                            "Tanggung jawab atasan",
                            "Hal yang perlu dilakukan untuk kemajuan", // Best
                            "Hanya buang waktu",
                            "Mengganggu rutinitas"
                        ],
                        correctAnswer: "Hal yang perlu dilakukan untuk kemajuan",
                        points: 5
                    }
                ]
            }
        }
    });

    console.log("✅ FULL RESEED COMPLETED SUCCESSFULLY!");
}

main()
    .catch((e) => {
        console.error("❌ Reseed Failed:", e);
        process.exit(1);
    });
