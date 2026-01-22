"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface Question {
    id: string;
    text: string;
    options: string[];
    correctAnswer: string;
    points: number;
}

interface ResultData {
    score: number;
    answers: Record<string, string>;
    questions: Question[];
    tryout: {
        title: string;
    };
}

export default function ResultPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [data, setData] = useState<ResultData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // We need a dedicated API to fetch result with correct answers (User must have permissions: i.e. ALREADY SUBMITTED)
        // For now, I'll fetch the tryout result from a new endpoint or reusing existing logic effectively.
        // I haven't created a specific "GET Result" API.
        // Let's create a quick client-side fetcher that calls two endpoints or one combined.
        // Actually, `GET /api/student/tryouts/[id]` returns score if taken, but not full detailed review.
        // I should create `GET /api/student/tryouts/[id]/result`.

        // Wait, let's implement the fetching logic here assuming the endpoint exists or I create it.
        // I'll create `src/app/api/student/tryouts/[id]/result/route.ts` next.

        fetchResult();
    }, [id]);

    const fetchResult = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`/api/student/tryouts/${id}/result`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const json = await res.json();
                setData(json);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="text-center py-20">Loading Result...</div>;
    if (!data) return <div className="text-center py-20">Hasil tidak ditemukan.</div>;

    const totalQuestions = data.questions.length;
    const correctCount = data.questions.filter(q => data.answers[q.id] === q.correctAnswer).length;
    const wrongCount = totalQuestions - correctCount;

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Navbar />
            <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-12">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white text-center">
                        <h2 className="text-xl opacity-90 mb-2">Hasil Tryout</h2>
                        <h1 className="text-3xl font-bold mb-6">{data.tryout.title}</h1>

                        <div className="flex justify-center gap-12">
                            <div className="text-center">
                                <div className="text-sm opacity-80 uppercase tracking-widest">Skor Akhir</div>
                                <div className="text-6xl font-black mt-2">{data.score}</div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 p-8 border-b-2 border-gray-100">
                        <div className="text-center p-4 bg-green-50 rounded-lg border border-green-100">
                            <div className="text-green-600 font-bold text-lg">{correctCount}</div>
                            <div className="text-xs text-green-700 uppercase">Benar</div>
                        </div>
                        <div className="text-center p-4 bg-red-50 rounded-lg border border-red-100">
                            <div className="text-red-500 font-bold text-lg">{wrongCount}</div>
                            <div className="text-xs text-red-700 uppercase">Salah</div>
                        </div>
                        <div className="text-center p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <div className="text-gray-600 font-bold text-lg">{totalQuestions}</div>
                            <div className="text-xs text-gray-700 uppercase">Total Soal</div>
                        </div>
                    </div>
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-6">Pembahasan & Kunci Jawaban</h3>
                <div className="space-y-6">
                    {data.questions.map((q, idx) => {
                        const userAnswer = data.answers[q.id];
                        const isCorrect = userAnswer === q.correctAnswer;

                        return (
                            <div key={q.id} className={`bg-white rounded-lg shadow p-6 border-l-4 ${isCorrect ? 'border-green-500' : 'border-red-500'}`}>
                                <div className="flex gap-4">
                                    <span className="font-bold text-gray-500">No. {idx + 1}</span>
                                    <div className="flex-1">
                                        <p className="text-lg font-medium text-gray-900 mb-4">{q.text}</p>
                                        <div className="space-y-2">
                                            {q.options.map(opt => {
                                                const isSelected = userAnswer === opt;
                                                const isRealAnswer = q.correctAnswer === opt;

                                                let bgClass = "bg-gray-50 border-gray-200";
                                                if (isRealAnswer) bgClass = "bg-green-100 border-green-500 text-green-900 font-bold";
                                                else if (isSelected && !isCorrect) bgClass = "bg-red-100 border-red-500 text-red-900";

                                                return (
                                                    <div key={opt} className={`p-3 rounded border text-sm flex justify-between ${bgClass}`}>
                                                        <span>{opt}</span>
                                                        {isRealAnswer && <span className="text-xs bg-green-600 text-white px-2 py-1 rounded">Kunci</span>}
                                                        {isSelected && !isCorrect && <span className="text-xs bg-red-600 text-white px-2 py-1 rounded">Jawabanmu</span>}
                                                        {isSelected && isCorrect && <span className="text-xs bg-green-600 text-white px-2 py-1 rounded">Jawabanmu</span>}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>

                <div className="mt-12 text-center">
                    <Link href="/dashboard/tryouts" className="bg-gray-800 hover:bg-gray-900 text-white px-8 py-4 rounded-lg font-bold shadow-lg transition">
                        Kembali ke Daftar Tryout
                    </Link>
                </div>
            </main>
        </div>
    );
}
