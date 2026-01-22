"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface Question {
    id: string;
    text: string;
    options: string[];
    correctAnswer: string;
    points: number;
}

export default function EditTryoutPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const router = useRouter();

    // States
    const [loading, setLoading] = useState(true);
    const [questions, setQuestions] = useState<Question[]>([]);

    // Tryout Metadata State
    const [tryoutData, setTryoutData] = useState({
        title: "",
        duration: 0,
        category: "TIU",
        isActive: true
    });

    // Question Form State
    const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
    const [questionText, setQuestionText] = useState("");
    const [options, setOptions] = useState(["", "", "", "", ""]);
    const [correctAnswer, setCorrectAnswer] = useState("0");
    const [points, setPoints] = useState(5);

    useEffect(() => {
        if (id) {
            Promise.all([fetchTryoutDetails(), fetchQuestions()])
                .finally(() => setLoading(false));
        }
    }, [id]);

    const fetchTryoutDetails = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`/api/admin/tryouts/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setTryoutData({
                    title: data.tryout.title,
                    duration: data.tryout.duration,
                    category: data.tryout.category,
                    isActive: data.tryout.isActive
                });
            }
        } catch (error) {
            console.error("Failed to fetch tryout details", error);
        }
    };

    const fetchQuestions = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const res = await fetch(`/api/admin/tryouts/${id}/questions`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setQuestions(data.questions);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleUpdateTryout = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`/api/admin/tryouts/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(tryoutData)
            });
            if (res.ok) {
                alert("Informasi Tryout berhasil diperbarui!");
            } else {
                alert("Gagal memperbarui tryout");
            }
        } catch (error) {
            console.error(error);
            alert("Terjadi kesalahan");
        }
    };

    const handleSaveQuestion = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem("token");

        // Filter empty options
        const validOptions = options.filter(o => o.trim() !== "");
        if (validOptions.length < 2) {
            alert("Minimal 2 pilihan jawaban");
            return;
        }

        const correctOptionString = options[parseInt(correctAnswer)];
        if (!correctOptionString) {
            alert("Pilihan jawaban benar tidak valid");
            return;
        }

        const endpoint = editingQuestion
            ? `/api/admin/questions/${editingQuestion.id}`
            : `/api/admin/tryouts/${id}/questions`;

        const method = editingQuestion ? "PATCH" : "POST";

        try {
            const res = await fetch(endpoint, {
                method: method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    text: questionText,
                    options: validOptions,
                    correctAnswer: correctOptionString,
                    points
                })
            });

            if (res.ok) {
                alert(editingQuestion ? "Soal berhasil diperbarui!" : "Soal berhasil ditambahkan!");
                setQuestionText("");
                setOptions(["", "", "", "", ""]);
                setCorrectAnswer("0");
                setPoints(5);
                setEditingQuestion(null);
                fetchQuestions();
            } else {
                alert("Gagal menyimpan soal");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteQuestion = async (questionId: string) => {
        if (!confirm("Apakah Anda yakin ingin menghapus soal ini?")) return;
        const token = localStorage.getItem("token");

        try {
            const res = await fetch(`/api/admin/questions/${questionId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                alert("Soal berhasil dihapus");
                fetchQuestions();
            } else {
                alert("Gagal menghapus soal");
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleEditClick = (q: Question) => {
        setEditingQuestion(q);
        setQuestionText(q.text);

        // Pad options to 5 for the form
        const paddedOptions = [...q.options];
        while (paddedOptions.length < 5) paddedOptions.push("");
        setOptions(paddedOptions);

        // Find index of correct answer
        const correctIndex = q.options.indexOf(q.correctAnswer);
        setCorrectAnswer(correctIndex >= 0 ? correctIndex.toString() : "0");

        setPoints(q.points);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleOptionChange = (index: number, value: string) => {
        const newOptions = [...options];
        newOptions[index] = value;
        setOptions(newOptions);
    };

    if (loading) return <div className="p-8 text-center text-gray-900">Loading editor...</div>;

    return (
        <div className="min-h-screen flex bg-gray-50">
            {/* Sidebar */}
            <nav className="w-64 bg-gradient-to-b from-blue-600 to-indigo-600 text-white shadow-lg flex flex-col h-screen fixed">
                <div className="p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <Image src="/images/logo.svg" alt="Logo" width={40} height={40} />
                        <h1 className="text-2xl font-bold">Bimbel OSEAN</h1>
                    </div>
                    <Link href="/admin/tryouts" className="text-blue-100 text-sm hover:underline">← Kembali ke Daftar Tryout</Link>
                </div>
                <div className="p-6">
                    <p className="font-bold mb-2">📝 Mode Edit</p>
                    <div className="text-sm text-blue-100">
                        Anda sedang mengedit tryout dan soal-soalnya.
                    </div>
                </div>
            </nav>

            <main className="flex-1 ml-64 p-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Edit Tryout & Soal</h1>
                </header>

                {/* Metadata Editor */}
                <div className="bg-white rounded-lg shadow p-6 mb-8 border-l-4 border-indigo-600">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">✏️ Edit Informasi Tryout</h2>
                    <form onSubmit={handleUpdateTryout} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-bold text-gray-700 mb-1">Judul Tryout</label>
                            <input
                                value={tryoutData.title}
                                onChange={(e) => setTryoutData({ ...tryoutData, title: e.target.value })}
                                className="w-full border p-2 rounded text-gray-900 focus:ring-2 focus:ring-indigo-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Durasi (Menit)</label>
                            <input
                                type="number"
                                value={tryoutData.duration}
                                onChange={(e) => setTryoutData({ ...tryoutData, duration: parseInt(e.target.value) })}
                                className="w-full border p-2 rounded text-gray-900 focus:ring-2 focus:ring-indigo-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1">Kategori</label>
                            <select
                                value={tryoutData.category}
                                onChange={(e) => setTryoutData({ ...tryoutData, category: e.target.value })}
                                className="w-full border p-2 rounded text-gray-900 focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="TIU">TIU</option>
                                <option value="TWK">TWK</option>
                                <option value="TKP">TKP</option>
                                <option value="SKD">SKD (Campuran)</option>
                            </select>
                        </div>
                        <div>
                            <label className="flex items-center gap-2 mt-4 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={tryoutData.isActive}
                                    onChange={(e) => setTryoutData({ ...tryoutData, isActive: e.target.checked })}
                                    className="w-5 h-5 text-indigo-600"
                                />
                                <span className="text-gray-900 font-bold">Status Aktif</span>
                            </label>
                        </div>
                        <div className="md:col-span-2 flex justify-end">
                            <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded font-bold transition">
                                Simpan Perubahan Info
                            </button>
                        </div>
                    </form>
                </div>

                <hr className="my-8 border-gray-200" />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Create/Edit Question Form */}
                    <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md h-fit border-t-4 border-green-500">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-900">{editingQuestion ? "Edit Soal" : "Tambah Soal Baru"}</h3>
                            {editingQuestion && (
                                <button onClick={() => {
                                    setEditingQuestion(null);
                                    setQuestionText("");
                                    setOptions(["", "", "", "", ""]);
                                    setPoints(5);
                                }} className="text-xs text-red-600 underline">Batal Edit</button>
                            )}
                        </div>
                        <form onSubmit={handleSaveQuestion} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-1 text-gray-700">Pertanyaan</label>
                                <textarea
                                    value={questionText}
                                    onChange={(e) => setQuestionText(e.target.value)}
                                    className="w-full border border-gray-300 p-2 rounded focus:ring-2 focus:ring-green-500 h-32 text-gray-900"
                                    placeholder="Tulis soal di sini..."
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-1 text-gray-700">Pilihan Jawaban</label>
                                {options.map((opt, idx) => (
                                    <div key={idx} className="flex gap-2 mb-2 items-center">
                                        <input
                                            type="radio"
                                            name="correctAnswer"
                                            value={idx}
                                            checked={correctAnswer === idx.toString()}
                                            onChange={(e) => setCorrectAnswer(e.target.value)}
                                            className="w-4 h-4 text-green-600 focus:ring-green-500"
                                        />
                                        <input
                                            type="text"
                                            value={opt}
                                            onChange={(e) => handleOptionChange(idx, e.target.value)}
                                            className="w-full border border-gray-300 p-2 rounded text-gray-900 focus:ring-2 focus:ring-green-500"
                                            placeholder={`Pilihan ${String.fromCharCode(65 + idx)}`}
                                        />
                                    </div>
                                ))}
                                <p className="text-xs text-gray-500">*Pilih radio button untuk menentukan kunci jawaban.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-1 text-gray-700">Poin</label>
                                <input
                                    type="number"
                                    value={points}
                                    onChange={(e) => setPoints(parseInt(e.target.value))}
                                    className="w-full border border-gray-300 p-2 rounded text-gray-900 focus:ring-2 focus:ring-green-500"
                                />
                            </div>

                            <button type="submit" className={`w-full text-white font-bold py-2 rounded transition ${editingQuestion ? "bg-orange-500 hover:bg-orange-600" : "bg-green-600 hover:bg-green-700"}`}>
                                {editingQuestion ? "Update Soal" : "+ Simpan Soal"}
                            </button>
                        </form>
                    </div>

                    {/* Questions List */}
                    <div className="lg:col-span-2 space-y-4">
                        <h3 className="text-xl font-bold text-gray-900">Daftar Soal ({questions.length})</h3>
                        {questions.map((q, index) => (
                            <div key={q.id} className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm hover:shadow-md transition">
                                <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-3">
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-blue-600 text-lg">Soal #{index + 1}</span>
                                        <span className="bg-gray-100 text-gray-800 text-xs font-bold px-2 py-1 rounded">{q.points} Poin</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEditClick(q)}
                                            className="text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition"
                                            title="Edit Soal"
                                        >
                                            ✏️ Edit
                                        </button>
                                        <button
                                            onClick={() => handleDeleteQuestion(q.id)}
                                            className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition"
                                            title="Hapus Soal"
                                        >
                                            🗑️ Hapus
                                        </button>
                                    </div>
                                </div>
                                <div className="text-gray-900 font-medium mb-4 whitespace-pre-wrap">{q.text}</div>
                                <div className="space-y-2">
                                    {q.options.map((opt, i) => (
                                        <div key={i} className={`p-2 rounded border ${opt === q.correctAnswer ? "bg-green-50 border-green-500 text-green-900 font-bold" : "bg-gray-50 border-gray-200 text-gray-700"}`}>
                                            <span className="mr-2">{String.fromCharCode(65 + i)}.</span>
                                            {opt}
                                            {opt === q.correctAnswer && <span className="float-right text-green-600">✔ Benar</span>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                        {questions.length === 0 && (
                            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                                <p className="text-gray-500">Belum ada soal yang ditambahkan.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
