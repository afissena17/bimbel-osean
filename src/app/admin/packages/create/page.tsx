"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function CreatePackagePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    type: "TNI",
    description: "",
    price: "",
    durationDays: "",
  });

  useEffect(() => {
    const authToken = localStorage.getItem("token");
    if (!authToken) {
      router.push("/login");
      return;
    }
    setToken(authToken);
  }, [router]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "price" || name === "durationDays" ? parseInt(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/packages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Terjadi kesalahan saat membuat paket");
        return;
      }

      router.push("/admin/dashboard?tab=packages");
    } catch (err) {
      setError("Terjadi kesalahan saat membuat paket");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="flex-1">
        {/* Header */}
        <header className="bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md p-6 border-b-2 border-blue-200">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900">✨ Buat Paket Baru</h1>
            <p className="text-gray-600 text-sm mt-1">Tambahkan paket bimbel baru ke dalam sistem</p>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-8">
          <Link
            href="/admin/dashboard?tab=packages"
            className="text-blue-600 hover:text-blue-800 font-medium mb-6 inline-block"
          >
            ← Kembali ke Daftar Paket
          </Link>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-600 text-red-700 p-4 rounded-lg mb-6 flex items-start">
              <span className="text-2xl mr-3">⚠️</span>
              <div>
                <p className="font-bold">Terjadi Kesalahan</p>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-lg shadow-lg p-8 border-t-4 border-blue-600"
          >
            <div className="mb-8">
              <label className="block text-sm font-bold text-gray-900 mb-3">
                📚 Nama Paket
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Contoh: TNI Persiapan 3 Bulan"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition"
              />
            </div>

            <div className="mb-8">
              <label className="block text-sm font-bold text-gray-900 mb-3">
                🎖️ Tipe Paket
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition bg-white cursor-pointer font-semibold"
              >
                <option value="TNI">TNI (Tentara Nasional Indonesia)</option>
                <option value="POLRI">POLRI (Kepolisian Negara RI)</option>
                <option value="KEDINASAN">Sekolah Kedinasan</option>
              </select>
            </div>

            <div className="mb-8">
              <label className="block text-sm font-bold text-gray-900 mb-3">
                📝 Deskripsi
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                placeholder="Jelaskan isi, materi, dan manfaat paket ini untuk peserta..."
                rows={5}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition resize-none"
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-8">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-3">
                  💰 Harga (Rp)
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="10000"
                  placeholder="Contoh: 1000000"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 mb-3">
                  ⏱️ Durasi (Hari)
                </label>
                <input
                  type="number"
                  name="durationDays"
                  value={formData.durationDays}
                  onChange={handleChange}
                  required
                  min="1"
                  step="1"
                  placeholder="Contoh: 90"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition"
                />
              </div>
            </div>

            <div className="flex gap-4 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-400 text-white px-8 py-3 rounded-lg font-bold transition shadow-md hover:shadow-lg"
              >
                {loading ? "⏳ Membuat Paket..." : "✅ Buat Paket"}
              </button>
              <Link
                href="/admin/dashboard?tab=packages"
                className="px-8 py-3 rounded-lg font-bold transition border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700"
              >
                Batal
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
