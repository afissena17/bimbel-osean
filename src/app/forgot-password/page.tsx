"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function ForgotPasswordPage() {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [email, setEmail] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setSuccess(false);
        setLoading(true);

        try {
            const response = await fetch("/api/auth/forgot-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to send reset link");
                return;
            }

            setSuccess(true);
            setEmail("");
        } catch (err) {
            setError("Something went wrong. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 to-indigo-100">
            <Navbar />
            <main className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-lg border border-gray-100">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Lupa Password?</h1>
                    <p className="text-gray-600 mb-8">
                        Masukkan email Anda untuk menerima link reset password.
                    </p>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md mb-6">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-md mb-6">
                            Jika email terdaftar, kami telah mengirimkan link untuk mereset password Anda. Silakan cek inbox/spam email Anda.
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-semibold text-gray-800 mb-2">
                                Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="nama@email.com"
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white text-gray-900 placeholder-gray-500 transition"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
                        >
                            {loading ? "Mengirim..." : "Kirim Link Reset"}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <Link href="/login" className="text-blue-600 font-semibold hover:text-blue-700">
                            &larr; Kembali ke Login
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
