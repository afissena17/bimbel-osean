"use client";

import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import { motion, Variants } from "framer-motion";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        {/* Hero Section dengan Gradient */}
        <section className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-20 px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="max-w-7xl mx-auto text-center"
          >
            <motion.div variants={fadeInUp} className="flex justify-center mb-6">
              <Image src="/images/logo.svg" alt="Bimbel OSEAN Logo" width={80} height={80} />
            </motion.div>
            <motion.h1 variants={fadeInUp} className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Bimbingan Belajar OSEAN
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-xl md:text-2xl text-gray-700 mb-8 font-medium">
              Persiapan terbaik untuk masuk TNI, POLRI, dan Sekolah Kedinasan
            </motion.p>
            <motion.p variants={fadeInUp} className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Raih impian Anda bersama instruktur berpengalaman dan materi pembelajaran terlengkap. Sudah dipercaya oleh ribuan peserta!
            </motion.p>
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/packages"
                className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 font-semibold transition transform hover:scale-105"
              >
                Lihat Paket Bimbel
              </Link>
              <Link
                href="/register"
                className="bg-green-600 text-white px-8 py-4 rounded-lg hover:bg-green-700 font-semibold transition transform hover:scale-105"
              >
                Daftar Sekarang
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* Stats Section */}
        <section className="bg-white py-12 px-4 border-b border-gray-100">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
              className="grid grid-cols-2 md:grid-cols-4 gap-8"
            >
              <motion.div variants={fadeInUp} className="text-center">
                <p className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">5000+</p>
                <p className="text-gray-600 font-medium">Siswa Berhasil</p>
              </motion.div>
              <motion.div variants={fadeInUp} className="text-center">
                <p className="text-3xl md:text-4xl font-bold text-green-600 mb-2">95%</p>
                <p className="text-gray-600 font-medium">Tingkat Kelulusan</p>
              </motion.div>
              <motion.div variants={fadeInUp} className="text-center">
                <p className="text-3xl md:text-4xl font-bold text-purple-600 mb-2">50+</p>
                <p className="text-gray-600 font-medium">Instruktur Profesional</p>
              </motion.div>
              <motion.div variants={fadeInUp} className="text-center">
                <p className="text-3xl md:text-4xl font-bold text-orange-600 mb-2">10+</p>
                <p className="text-gray-600 font-medium">Tahun Berpengalaman</p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <motion.h2
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-4xl font-bold text-gray-900 text-center mb-12"
            >
              Mengapa Memilih Kami?
            </motion.h2>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
              className="grid md:grid-cols-3 gap-8"
            >
              <motion.div variants={fadeInUp} className="bg-white p-8 rounded-lg shadow-lg border-t-4 border-blue-600 hover:shadow-xl transition">
                <div className="text-4xl mb-4">👨‍🏫</div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Instruktur Berpengalaman</h3>
                <p className="text-gray-700 leading-relaxed">
                  Tim instruktur profesional dengan pengalaman bertahun-tahun di bidang persiapan TNI, POLRI, dan Sekolah Kedinasan. Mereka telah membantu ribuan siswa mencapai impian mereka.
                </p>
              </motion.div>
              <motion.div variants={fadeInUp} className="bg-white p-8 rounded-lg shadow-lg border-t-4 border-green-600 hover:shadow-xl transition">
                <div className="text-4xl mb-4">📚</div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Materi Lengkap & Terkini</h3>
                <p className="text-gray-700 leading-relaxed">
                  Materi pembelajaran yang komprehensif dan selalu diperbarui sesuai dengan standar ujian terbaru. Akses video, soal, dan pembahasan kapan saja.
                </p>
              </motion.div>
              <motion.div variants={fadeInUp} className="bg-white p-8 rounded-lg shadow-lg border-t-4 border-purple-600 hover:shadow-xl transition">
                <div className="text-4xl mb-4">🎯</div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Dukungan Penuh</h3>
                <p className="text-gray-700 leading-relaxed">
                  Konsultasi gratis, bimbingan personal, dan dukungan penuh selama proses belajar hingga Anda lulus ujian dan diterima.
                </p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Program Section */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-7xl mx-auto">
            <motion.h2
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-4xl font-bold text-gray-900 text-center mb-12"
            >
              Program Bimbingan Kami
            </motion.h2>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
              className="grid md:grid-cols-3 gap-8"
            >
              <motion.div variants={fadeInUp} className="bg-gradient-to-br from-red-50 to-red-100 p-8 rounded-lg border-2 border-red-200">
                <div className="text-5xl font-bold text-red-700 mb-4">TNI</div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Program Persiapan TNI</h3>
                <ul className="text-gray-700 space-y-2 mb-6">
                  <li>✓ Tes Akademik Lengkap</li>
                  <li>✓ Latihan Fisik & Kesehatan</li>
                  <li>✓ Simulasi Wawancara</li>
                  <li>✓ Persiapan Psikotes</li>
                </ul>
                <Link href="/packages" className="text-red-600 font-bold hover:text-red-700">
                  Lihat Paket →
                </Link>
              </motion.div>

              <motion.div variants={fadeInUp} className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-lg border-2 border-blue-200">
                <div className="text-5xl font-bold text-blue-700 mb-4">POLRI</div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Program Persiapan POLRI</h3>
                <ul className="text-gray-700 space-y-2 mb-6">
                  <li>✓ Tes Seleksi Administrasi</li>
                  <li>✓ Latihan Kesehatan & Fisik</li>
                  <li>✓ Wawancara & Interview</li>
                  <li>✓ Tes Psikologi Lengkap</li>
                </ul>
                <Link href="/packages" className="text-blue-600 font-bold hover:text-blue-700">
                  Lihat Paket →
                </Link>
              </motion.div>

              <motion.div variants={fadeInUp} className="bg-gradient-to-br from-green-50 to-green-100 p-8 rounded-lg border-2 border-green-200">
                <div className="text-5xl font-bold text-green-700 mb-4">SKD</div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Program Sekolah Kedinasan</h3>
                <ul className="text-gray-700 space-y-2 mb-6">
                  <li>✓ Persiapan Ujian Masuk</li>
                  <li>✓ Pengetahuan Umum & Inti</li>
                  <li>✓ Tes Potensi Akademik</li>
                  <li>✓ Bimbingan Khusus</li>
                </ul>
                <Link href="/packages" className="text-green-600 font-bold hover:text-green-700">
                  Lihat Paket →
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Gallery Section */}
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <motion.h2
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-4xl font-bold text-gray-900 text-center mb-6"
            >
              Galeri Kegiatan
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-gray-600 text-center mb-12 max-w-2xl mx-auto"
            >
              Intip keseruan dan keseriusan para siswa OSEAN dalam mempersiapkan diri. Dari latihan fisik hingga pembelajaran di kelas.
            </motion.p>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
              className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              <motion.div variants={fadeInUp} className="md:col-span-2 md:row-span-2 relative h-64 md:h-96 rounded-2xl overflow-hidden shadow-lg group">
                <div className="absolute inset-0 bg-blue-900 animate-pulse opacity-10 group-hover:opacity-0 transition"></div>
                <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
                  <span className="text-gray-400 text-lg">📸 Foto Latihan Fisik</span>
                </div>
                {/* Note: Ganti div diatas dengan <Image> jika sudah ada foto aslinya */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
                  <h3 className="text-white font-bold text-xl">Latihan Kesamaptaan</h3>
                  <p className="text-gray-200 text-sm">Persiapan fisik standar militer</p>
                </div>
              </motion.div>
              <motion.div variants={fadeInUp} className="relative h-48 rounded-2xl overflow-hidden shadow-md group">
                <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
                  <span className="text-gray-400 text-sm">📸 Suasana Kelas</span>
                </div>
              </motion.div>
              <motion.div variants={fadeInUp} className="relative h-48 rounded-2xl overflow-hidden shadow-md group">
                <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
                  <span className="text-gray-400 text-sm">📸 Tryout CAT</span>
                </div>
              </motion.div>
              <motion.div variants={fadeInUp} className="relative h-48 rounded-2xl overflow-hidden shadow-md group">
                <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
                  <span className="text-gray-400 text-sm">📸 Sesi Konsultasi</span>
                </div>
              </motion.div>
              <motion.div variants={fadeInUp} className="relative h-48 rounded-2xl overflow-hidden shadow-md group">
                <div className="absolute inset-0 flex items-center justify-center bg-gray-200">
                  <span className="text-gray-400 text-sm">📸 Wisuda Siswa</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Floating WhatsApp Button */}
        <a
          href="https://wa.me/6281234567890?text=Halo%20Bimbel%20OSEAN,%20saya%20tertarik%20untuk%20bertanya%20lebih%20lanjut"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-8 right-8 z-50 bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-2xl flex items-center gap-2 transform hover:scale-110 transition duration-300 group"
          aria-label="Chat WhatsApp"
        >
          <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
          <span className="hidden group-hover:block font-bold">Chat Kami</span>
        </a>

        {/* Mentors Section */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-7xl mx-auto">
            <motion.h2
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-4xl font-bold text-gray-900 text-center mb-6"
            >
              Tim Instruktur Profesional
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-gray-600 text-center mb-12 max-w-2xl mx-auto"
            >
              Dibimbing langsung oleh para pakar, purnawirawan, dan praktisi terbaik di bidangnya untuk memastikan materi yang akurat dan relevan.
            </motion.p>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={staggerContainer}
              className="grid md:grid-cols-4 gap-8"
            >
              {/* Mentor 1 */}
              <motion.div variants={fadeInUp} className="text-center group">
                <div className="relative w-40 h-40 mx-auto mb-4 rounded-full overflow-hidden border-4 border-blue-100 group-hover:border-blue-500 transition duration-300">
                  <div className="absolute inset-0 bg-gray-300 flex items-center justify-center">
                    <span className="text-4xl">👨‍✈️</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Kapten (Purn) Budi</h3>
                <p className="text-blue-600 font-medium mb-2">Kepala Instruktur TNI</p>
                <p className="text-gray-500 text-sm">20 Tahun pengalaman di TNI AD, spesialis strategi tes akademik.</p>
              </motion.div>

              {/* Mentor 2 */}
              <motion.div variants={fadeInUp} className="text-center group">
                <div className="relative w-40 h-40 mx-auto mb-4 rounded-full overflow-hidden border-4 border-green-100 group-hover:border-green-500 transition duration-300">
                  <div className="absolute inset-0 bg-gray-300 flex items-center justify-center">
                    <span className="text-4xl">👮‍♂️</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900">AKP Santoso, S.H.</h3>
                <p className="text-green-600 font-medium mb-2">Instruktur Hukum & POLRI</p>
                <p className="text-gray-500 text-sm">Praktisi hukum kepolisian, ahli tes wawasan kebangsaan.</p>
              </motion.div>

              {/* Mentor 3 */}
              <motion.div variants={fadeInUp} className="text-center group">
                <div className="relative w-40 h-40 mx-auto mb-4 rounded-full overflow-hidden border-4 border-purple-100 group-hover:border-purple-500 transition duration-300">
                  <div className="absolute inset-0 bg-gray-300 flex items-center justify-center">
                    <span className="text-4xl">🧠</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Dr. Rina Psi.</h3>
                <p className="text-purple-600 font-medium mb-2">Psikolog Militer</p>
                <p className="text-gray-500 text-sm">Ahli psikotes & wawancara mental ideologi.</p>
              </motion.div>

              {/* Mentor 4 */}
              <motion.div variants={fadeInUp} className="text-center group">
                <div className="relative w-40 h-40 mx-auto mb-4 rounded-full overflow-hidden border-4 border-orange-100 group-hover:border-orange-500 transition duration-300">
                  <div className="absolute inset-0 bg-gray-300 flex items-center justify-center">
                    <span className="text-4xl">🏃</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900">Coach Hendara</h3>
                <p className="text-orange-600 font-medium mb-2">Pelatih Fisik Profesional</p>
                <p className="text-gray-500 text-sm">Mantan atlet nasional, spesialis peningkatan stamina & kesamaptaan.</p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl font-bold text-gray-900 text-center mb-12">
              Testimoni Siswa Kami
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white p-8 rounded-lg shadow-lg">
                <div className="flex items-center mb-4">
                  <span className="text-yellow-500 text-lg">★★★★★</span>
                </div>
                <p className="text-gray-700 mb-4 italic">
                  "Terima kasih OSEAN! Berkat bimbingan intensif, saya berhasil lulus tes TNI. Instruktur-instruktur sangat berpengalaman dan sabar."
                </p>
                <p className="font-bold text-gray-900">Adi Pratama</p>
                <p className="text-gray-600 text-sm">TNI AL, Angkatan 2024</p>
              </div>

              <div className="bg-white p-8 rounded-lg shadow-lg">
                <div className="flex items-center mb-4">
                  <span className="text-yellow-500 text-lg">★★★★★</span>
                </div>
                <p className="text-gray-700 mb-4 italic">
                  "Materi yang diajarkan sangat relevan dengan soal ujian. Konsultasi gratis juga sangat membantu saya memahami kelemahan."
                </p>
                <p className="font-bold text-gray-900">Siti Nurhaliza</p>
                <p className="text-gray-600 text-sm">POLRI Akpol, Angkatan 2024</p>
              </div>

              <div className="bg-white p-8 rounded-lg shadow-lg">
                <div className="flex items-center mb-4">
                  <span className="text-yellow-500 text-lg">★★★★★</span>
                </div>
                <p className="text-gray-700 mb-4 italic">
                  "Nilai saya meningkat drastis setelah bergabung dengan OSEAN. Metode pembelajaran yang interaktif membuat belajar jadi menyenangkan."
                </p>
                <p className="font-bold text-gray-900">Rafi Gunawan</p>
                <p className="text-gray-600 text-sm">STAN, Angkatan 2024</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl font-bold text-gray-900 text-center mb-12">
              Pertanyaan yang Sering Diajukan
            </h2>
            <div className="space-y-6">
              <details className="bg-gray-50 p-6 rounded-lg cursor-pointer hover:bg-gray-100">
                <summary className="font-bold text-gray-900 text-lg">
                  Berapa biaya pendaftaran?
                </summary>
                <p className="text-gray-700 mt-4">
                  Gratis! Tidak ada biaya pendaftaran. Anda hanya membayar untuk paket bimbingan yang Anda pilih sesuai dengan kebutuhan Anda.
                </p>
              </details>

              <details className="bg-gray-50 p-6 rounded-lg cursor-pointer hover:bg-gray-100">
                <summary className="font-bold text-gray-900 text-lg">
                  Berapa lama durasi program?
                </summary>
                <p className="text-gray-700 mt-4">
                  Program kami tersedia dalam berbagai durasi mulai dari 3 bulan hingga 6 bulan, tergantung paket yang Anda pilih. Fleksibel sesuai kebutuhan!
                </p>
              </details>

              <details className="bg-gray-50 p-6 rounded-lg cursor-pointer hover:bg-gray-100">
                <summary className="font-bold text-gray-900 text-lg">
                  Apakah bisa mendapat garansi uang kembali?
                </summary>
                <p className="text-gray-700 mt-4">
                  Kami memberikan garansi kepuasan 100%. Jika Anda tidak puas dengan layanan kami dalam 7 hari pertama, kami akan mengembalikan biaya Anda sepenuhnya.
                </p>
              </details>

              <details className="bg-gray-50 p-6 rounded-lg cursor-pointer hover:bg-gray-100">
                <summary className="font-bold text-gray-900 text-lg">
                  Apakah ada akses seumur hidup?
                </summary>
                <p className="text-gray-700 mt-4">
                  Ya! Semua materi yang Anda beli dapat diakses selamanya. Video pembelajaran, soal, dan pembahasan tetap bisa Anda pelajari kapan saja.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* CTA Section Final */}
        <section className="bg-gradient-to-r from-blue-600 to-indigo-600 py-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Jangan Tunda Lagi! Mulai Sekarang
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Setiap hari adalah kesempatan baru untuk mendekati impian Anda. Bergabunglah dengan ribuan siswa sukses kami hari ini!
            </p>
            <Link
              href="/register"
              className="bg-white text-blue-600 px-10 py-4 rounded-lg hover:bg-gray-100 font-bold text-lg transition transform hover:scale-105 inline-block"
            >
              Daftar Gratis Sekarang!
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-900 text-gray-300 py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Image src="/images/logo.svg" alt="Bimbel OSEAN Logo" width={40} height={40} />
                  <h4 className="font-bold text-white text-lg">OSEAN</h4>
                </div>
                <p className="text-sm">
                  OSEAN adalah lembaga bimbingan belajar terpercaya untuk persiapan TNI, POLRI, dan Sekolah Kedinasan.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-4">Program</h4>
                <ul className="text-sm space-y-2">
                  <li><a href="/packages" className="hover:text-white">Paket TNI</a></li>
                  <li><a href="/packages" className="hover:text-white">Paket POLRI</a></li>
                  <li><a href="/packages" className="hover:text-white">Paket Kedinasan</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-white mb-4">Kontak</h4>
                <ul className="text-sm space-y-2">
                  <li>📞 (021) 1234-5678</li>
                  <li>📧 info@osean.id</li>
                  <li>📍 Jakarta Selatan</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-white mb-4">Jam Operasional</h4>
                <ul className="text-sm space-y-2">
                  <li>Senin - Jumat: 08:00 - 18:00</li>
                  <li>Sabtu: 08:00 - 15:00</li>
                  <li>Minggu: Tutup</li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-700 pt-8 text-center">
              <p className="text-sm">
                © 2024 Bimbingan Belajar OSEAN. Semua hak dilindungi.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
