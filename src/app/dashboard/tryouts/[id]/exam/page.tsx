"use client";

import { useEffect, useState, useRef, use } from "react";
import { useRouter } from "next/navigation";

interface Question {
    id: string;
    text: string;
    options: string[];
    points: number;
}

interface TryoutDetail {
    id: string;
    title: string;
    duration: number; // in minutes
}

export default function ExamPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [tryout, setTryout] = useState<TryoutDetail | null>(null);

    // Exam State
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({}); // { questionId: answerString }
    const [timeLeft, setTimeLeft] = useState(0); // in seconds
    const [isSubmitting, setIsSubmitting] = useState(false);

    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // 1. Fetch Data (Tryout Info & Questions)
    useEffect(() => {
        const initExam = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                router.push("/login");
                return;
            }

            try {
                // Fetch Tryout Details for Duration
                const tryoutRes = await fetch(`/api/student/tryouts/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (!tryoutRes.ok) throw new Error("Failed to load tryout");
                const tryoutData = await tryoutRes.json();
                setTryout(tryoutData.tryout);

                // Fetch Questions
                const qRes = await fetch(`/api/student/tryouts/${id}/questions`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (qRes.status === 403) {
                    alert("Anda sudah mengerjakan tryout ini!");
                    router.push(`/dashboard/tryouts/${id}/result`);
                    return;
                }

                if (!qRes.ok) throw new Error("Failed to load questions");
                const qData = await qRes.json();
                setQuestions(qData.questions);

                // Initialize Timer
                setTimeLeft(tryoutData.tryout.duration * 60);

            } catch (error) {
                console.error(error);
                alert("Gagal memuat ujian. Silakan coba lagi.");
                router.push("/dashboard/tryouts");
            } finally {
                setLoading(false);
            }
        };

        initExam();
    }, [id, router]);

    // 2. Timer Logic
    useEffect(() => {
        if (loading || timeLeft <= 0) return;

        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timerRef.current!);
                    handleSubmit(true); // Auto submit
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerRef.current!);
    }, [loading, timeLeft]);

    // 3. Prevent Tab Close
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = "";
        };
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, []);

    // 4. Handle Answer Selection
    const handleAnswer = (option: string) => {
        const currentQ = questions[currentQuestionIndex];
        setAnswers((prev) => ({
            ...prev,
            [currentQ.id]: option,
        }));
    };

    // 5. Build Grid Status Color
    const getGridColor = (index: number) => {
        if (currentQuestionIndex === index) return "bg-blue-600 text-white border-blue-600";
        const qId = questions[index]?.id;
        if (answers[qId]) return "bg-green-500 text-white border-green-500";
        return "bg-white text-gray-700 border-gray-300 hover:bg-gray-50";
    };

    // 6. Format Time
    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    // 7. Submit Handler
    const handleSubmit = async (auto = false) => {
        if (!auto && !confirm("Yakin ingin mengumpulkan jawaban? Aksi ini tidak dapat dibatalkan.")) return;

        setIsSubmitting(true);
        if (timerRef.current) clearInterval(timerRef.current);

        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`/api/student/tryouts/${id}/submit`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ answers })
            });

            if (res.ok) {
                if (auto) alert("Waktu habis! Jawaban otomatis dikumpulkan.");
                router.push(`/dashboard/tryouts/${id}/result`);
            } else {
                const data = await res.json();
                alert(data.error || "Gagal mengumpulkan jawaban. Coba lagi.");
                setIsSubmitting(false);
            }
        } catch (err) {
            console.error(err);
            alert("Terjadi kesalahan koneksi. Coba lagi.");
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="h-screen flex items-center justify-center font-bold text-xl">Memuat Soal...</div>;

    return (
        <div className="min-h-screen bg-gray-100 flex flex-col">
            {/* Header */}
            <header className="bg-white shadow-md p-4 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div>
                        <h1 className="font-bold text-lg text-gray-800">{tryout?.title}</h1>
                        <p className="text-sm text-gray-500">Soal {currentQuestionIndex + 1} dari {questions.length}</p>
                    </div>
                    <div className={`text-2xl font-mono font-bold px-4 py-2 rounded ${timeLeft < 300 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-gray-100 text-gray-800'}`}>
                        {formatTime(timeLeft)}
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl w-full mx-auto p-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Main Question Area */}
                <div className="lg:col-span-3">
                    <div className="bg-white rounded-lg shadow-lg p-8 min-h-[400px]">
                        <p className="text-lg font-medium text-gray-900 mb-6 whitespace-pre-wrap leading-relaxed">
                            {questions[currentQuestionIndex]?.text}
                        </p>

                        <div className="space-y-3">
                            {questions[currentQuestionIndex]?.options.map((option, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleAnswer(option)}
                                    className={`w-full text-left p-4 rounded-lg border-2 transition flex items-center gap-3 ${answers[questions[currentQuestionIndex].id] === option
                                        ? "border-blue-500 bg-blue-50 text-blue-900 font-bold"
                                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700"
                                        }`}
                                >
                                    <span className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold border ${answers[questions[currentQuestionIndex].id] === option
                                        ? "bg-blue-500 text-white border-blue-500"
                                        : "bg-white text-gray-500 border-gray-300"
                                        }`}>
                                        {String.fromCharCode(65 + idx)}
                                    </span>
                                    {option}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex justify-between mt-6">
                        <button
                            disabled={currentQuestionIndex === 0}
                            onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg font-bold disabled:opacity-50"
                        >
                            ← Sebelumnya
                        </button>
                        <button
                            disabled={currentQuestionIndex === questions.length - 1}
                            onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold disabled:opacity-50"
                        >
                            Selanjutnya →
                        </button>
                    </div>
                </div>

                {/* Sidebar / Navigation Grid */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                        <h3 className="font-bold text-gray-700 mb-4">Navigasi Soal</h3>
                        <div className="grid grid-cols-5 gap-2">
                            {questions.map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setCurrentQuestionIndex(idx)}
                                    className={`aspect-square rounded border font-bold text-sm flex items-center justify-center transition ${getGridColor(idx)}`}
                                >
                                    {idx + 1}
                                </button>
                            ))}
                        </div>

                        <div className="mt-8 pt-6 border-t border-gray-100">
                            <div className="flex gap-2 items-center mb-4 text-xs text-gray-500">
                                <span className="w-3 h-3 bg-green-500 rounded-sm"></span> Dijawab
                                <span className="w-3 h-3 bg-white border border-gray-300 rounded-sm ml-2"></span> Belum
                                <span className="w-3 h-3 bg-blue-600 rounded-sm ml-2"></span> Aktif
                            </div>
                            <button
                                onClick={() => handleSubmit(false)}
                                disabled={isSubmitting}
                                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-bold shadow-md transition transform active:scale-95"
                            >
                                {isSubmitting ? "Mengirim..." : "Selesai & Kumpulkan ✅"}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
