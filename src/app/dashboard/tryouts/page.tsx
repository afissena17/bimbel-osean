"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface Tryout {
    id: string;
    title: string;
    description: string;
    category: string;
    duration: number;
    _count: {
        questions: number;
    };
    hasTaken: boolean;
    score?: number;
}

export default function StudentTryoutList() {
    const [tryouts, setTryouts] = useState<Tryout[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTryouts();
    }, []);

    const fetchTryouts = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch("/api/student/tryouts", {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setTryouts(data.tryouts);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Navbar />

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-12">
                <header className="mb-8">
                    <Link href="/dashboard" className="text-blue-600 hover:underline font-medium mb-4 inline-block">← Kembali ke Dashboard</Link>
                    <h1 className="text-3xl font-bold text-gray-900">Daftar Tryout Online</h1>
                    <p className="text-gray-600 mt-2">Pilih paket tryout yang ingin kamu kerjakan.</p>
                </header>

                {loading ? (
                    <p className="text-center py-12">Loading...</p>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tryouts.map(tryout => (
                            <div key={tryout.id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden flex flex-col">
                                <div className="bg-indigo-600 p-4">
                                    <span className="bg-indigo-800 text-white text-xs font-bold px-2 py-1 rounded">
                                        {tryout.category}
                                    </span>
                                    <h3 className="text-white font-bold text-xl mt-2">{tryout.title}</h3>
                                </div>
                                <div className="p-6 flex-1 flex flex-col">
                                    <div className="mb-4 text-sm text-gray-700 space-y-2">
                                        <p className="flex justify-between border-b pb-2">
                                            <span>⏱️ Durasi:</span>
                                            <span className="font-bold">{tryout.duration} Menit</span>
                                        </p>
                                        <p className="flex justify-between border-b pb-2">
                                            <span>❓ Jumlah Soal:</span>
                                            <span className="font-bold">{tryout._count.questions} Butir</span>
                                        </p>
                                        <p className="text-gray-500 text-xs mt-2 italic">
                                            {tryout.description || "Tidak ada deskripsi."}
                                        </p>
                                    </div>

                                    <div className="mt-auto">
                                        {tryout.hasTaken ? (
                                            <div className="bg-green-100 border border-green-300 rounded p-3 text-center">
                                                <p className="text-green-800 font-bold mb-1">Sudah Dikerjakan</p>
                                                <p className="text-3xl font-bold text-green-900">{tryout.score}</p>
                                                <Link href={`/dashboard/tryouts/${tryout.id}/result`} className="text-xs text-green-700 hover:underline block mt-2">
                                                    Lihat Detail
                                                </Link>
                                            </div>
                                        ) : (
                                            <Link
                                                href={`/dashboard/tryouts/${tryout.id}`}
                                                className="block w-full text-center bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded font-bold transition shadow-md hover:shadow-lg"
                                            >
                                                Mulai Mengerjakan
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {tryouts.length === 0 && (
                            <div className="col-span-full text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
                                <p className="text-gray-500">Belum ada tryout yang tersedia saat ini.</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
