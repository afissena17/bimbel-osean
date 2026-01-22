"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface Tryout {
    id: string;
    title: string;
    category: string;
    duration: number;
    isActive: boolean;
    _count: {
        questions: number;
    };
}

export default function AdminTryoutList() {
    const router = useRouter();
    const [tryouts, setTryouts] = useState<Tryout[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTryouts = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                router.push("/login");
                return;
            }

            try {
                const res = await fetch("/api/admin/tryouts", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.ok) {
                    const data = await res.json();
                    setTryouts(data.tryouts);
                }
            } catch (error) {
                console.error("Failed to fetch tryouts", error);
            } finally {
                setLoading(false);
            }
        };

        fetchTryouts();
    }, [router]);

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this tryout?")) return;
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`/api/admin/tryouts/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                setTryouts(tryouts.filter(t => t.id !== id));
            } else {
                alert("Failed to delete tryout");
            }
        } catch (err) {
            console.error(err);
            alert("Error deleting tryout");
        }
    };

    return (
        <div className="min-h-screen flex bg-gray-50">
            {/* Sidebar (Simplified copy for consistency) */}
            <nav className="w-64 bg-gradient-to-b from-blue-600 to-indigo-600 text-white shadow-lg flex flex-col h-screen fixed">
                <div className="p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <Image src="/images/logo.svg" alt="Logo" width={40} height={40} />
                        <h1 className="text-2xl font-bold">Bimbel OSEAN</h1>
                    </div>
                    <Link href="/admin/dashboard" className="text-blue-100 text-sm hover:underline">← Back to Dashboard</Link>
                </div>
                <div className="space-y-2 p-6">
                    <div className="bg-white bg-opacity-10 rounded-lg p-3">
                        <p className="font-bold">📝 Manajemen CAT</p>
                    </div>
                </div>
            </nav>

            <main className="flex-1 ml-64 p-8">
                <header className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Daftar Tryout / Simulasi CAT</h1>
                    <Link href="/admin/tryouts/create" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold shadow-md transition">
                        + Buat Tryout Baru
                    </Link>
                </header>

                {loading ? (
                    <p className="text-center">Loading...</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tryouts.map((tryout) => (
                            <div key={tryout.id} className="bg-white rounded-lg shadow-md border border-gray-200 p-6 flex flex-col">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">
                                        {tryout.category}
                                    </span>
                                    <span className={`text-xs font-bold px-2 py-1 rounded ${tryout.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                                        {tryout.isActive ? "Aktif" : "Non-Aktif"}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{tryout.title}</h3>
                                <div className="text-gray-600 text-sm mb-4 space-y-1">
                                    <p>⏱️ Durasi: {tryout.duration} Menit</p>
                                    <p>❓ Soal: {tryout._count.questions} Butir</p>
                                </div>
                                <div className="mt-auto pt-4 border-t border-gray-100 flex gap-2">
                                    <Link href={`/admin/tryouts/${tryout.id}/edit`} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 text-center py-2 rounded font-bold text-sm transition">
                                        Kelola Soal
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(tryout.id)}
                                        className="px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded transition"
                                        title="Hapus Tryout"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        ))}
                        {tryouts.length === 0 && (
                            <div className="col-span-full text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
                                <p className="text-gray-500 text-lg">Belum ada tryout yang dibuat.</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
