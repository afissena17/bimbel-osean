"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

interface TryoutDetail {
    id: string;
    title: string;
    description: string;
    duration: number;
    category: string;
    _count: {
        questions: number;
    };
    hasTaken: boolean;
    score?: number;
}

export default function TryoutDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [tryout, setTryout] = useState<TryoutDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTryout = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                router.push("/login");
                return;
            }

            try {
                const res = await fetch(`/api/student/tryouts/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setTryout(data.tryout);
                } else {
                    router.push("/dashboard/tryouts");
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchTryout();
    }, [id, router]);

    if (loading) return <div className="text-center py-20">Loading...</div>;
    if (!tryout) return <div className="text-center py-20">Tryout tidak ditemukan.</div>;

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Navbar />
            <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
                <Link href="/dashboard/tryouts" className="text-blue-600 hover:underline mb-8 block">← Kembali ke Daftar Tryout</Link>

                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="bg-indigo-600 p-8 text-white text-center">
                        <span className="bg-indigo-800 px-3 py-1 rounded-full text-sm font-bold tracking-wide uppercase">{tryout.category}</span>
                        <h1 className="text-3xl md:text-4xl font-bold mt-4 mb-2">{tryout.title}</h1>
                        <p className="opacity-90 max-w-2xl mx-auto">{tryout.description}</p>
                    </div>

                    <div className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                            <div className="bg-gray-50 p-6 rounded-lg text-center border border-gray-200">
                                <p className="text-gray-500 text-sm font-bold uppercase mb-1">Durasi Pengerjaan</p>
                                <p className="text-3xl font-bold text-gray-900">{tryout.duration} Menit</p>
                            </div>
                            <div className="bg-gray-50 p-6 rounded-lg text-center border border-gray-200">
                                <p className="text-gray-500 text-sm font-bold uppercase mb-1">Jumlah Soal</p>
                                <p className="text-3xl font-bold text-gray-900">{tryout._count.questions} Butir</p>
                            </div>
                        </div>

                        {tryout.hasTaken ? (
                            <div className="text-center bg-green-50 border-2 border-green-200 p-8 rounded-lg">
                                <h3 className="text-2xl font-bold text-green-800 mb-2">Kamu sudah mengerjakan tryout ini!</h3>
                                <p className="text-green-700 mb-4">Skor kamu:</p>
                                <div className="text-6xl font-black text-green-600 mb-6">{tryout.score}</div>
                                <Link href={`/dashboard/tryouts/${tryout.id}/result`} className="inline-block bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold transition">
                                    Lihat Detail Hasil & Pembahasan
                                </Link>
                            </div>
                        ) : (
                            <div className="text-center">
                                <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-lg mb-8 text-left max-w-2xl mx-auto">
                                    <h4 className="font-bold text-yellow-800 mb-2">⚠️ Perhatian Sebelum Memulai:</h4>
                                    <ul className="list-disc pl-5 text-sm text-yellow-900 space-y-1">
                                        <li>Pastikan koneksi internet stabil.</li>
                                        <li>Waktu akan berjalan otomatis saat tombol "Mulai" ditekan.</li>
                                        <li>Dilarang membuka tab lain atau melakukan kecurangan.</li>
                                        <li>Kerjakan dengan jujur dan teliti.</li>
                                    </ul>
                                </div>
                                <Link href={`/dashboard/tryouts/${tryout.id}/exam`} className="inline-block w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white text-xl px-12 py-4 rounded-lg font-bold shadow-lg transform transition hover:scale-105">
                                    🚀 Mulai Kerjakan Sekarang
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
