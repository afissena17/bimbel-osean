"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function CreateTryoutPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const token = localStorage.getItem("token");

        try {
            const res = await fetch("/api/admin/tryouts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: formData.get("title"),
                    description: formData.get("description"),
                    duration: formData.get("duration"),
                    category: formData.get("category"),
                }),
            });

            if (res.ok) {
                router.push("/admin/tryouts");
            } else {
                alert("Gagal membuat tryout");
            }
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-gray-50">
            <nav className="w-64 bg-gradient-to-b from-blue-600 to-indigo-600 text-white shadow-lg flex flex-col h-screen fixed">
                <div className="p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <Image src="/images/logo.svg" alt="Logo" width={40} height={40} />
                        <h1 className="text-2xl font-bold">Bimbel OSEAN</h1>
                    </div>
                    <Link href="/admin/tryouts" className="text-blue-100 text-sm hover:underline">← Kembali ke List</Link>
                </div>
            </nav>

            <main className="flex-1 ml-64 p-8 flex justify-center items-center">
                <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-2xl border-t-4 border-indigo-600">
                    <h1 className="text-2xl font-bold text-gray-900 mb-6">Buat Tryout Baru</h1>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-gray-700 font-bold mb-2">Judul Tryout</label>
                            <input name="title" type="text" className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="Contoh: Simulasi SKD Paket 1" required />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 font-bold mb-2">Kategori</label>
                                <select name="category" className="w-full border border-gray-300 p-3 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500">
                                    <option value="SKD">SKD (Seleksi Kompetensi Dasar)</option>
                                    <option value="TPA">TPA (Tes Potensi Akademik)</option>
                                    <option value="PSIKOTES">Psikotes</option>
                                    <option value="SAMAPTA">Teori Samapta</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-gray-700 font-bold mb-2">Durasi (Menit)</label>
                                <input name="duration" type="number" className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500" placeholder="90" required />
                            </div>
                        </div>

                        <div>
                            <label className="block text-gray-700 font-bold mb-2">Deskripsi (Opsional)</label>
                            <textarea name="description" className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-indigo-500 h-32" placeholder="Keterangan tambahan..."></textarea>
                        </div>

                        <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition transform active:scale-95">
                            {loading ? "Menyimpan..." : "Buat Tryout"}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}
