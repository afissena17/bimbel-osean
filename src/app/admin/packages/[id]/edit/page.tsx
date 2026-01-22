"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function EditPackagePage() {
  const router = useRouter();
  const params = useParams();
  const packageId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    type: "TNI",
    description: "",
    price: "",
    durationDays: "",
    isActive: true,
  });

  useEffect(() => {
    const authToken = localStorage.getItem("token");
    if (!authToken) {
      router.push("/login");
      return;
    }
    setToken(authToken);
    fetchPackage();
  }, [router]);

  const fetchPackage = async () => {
    try {
      const response = await fetch(`/api/packages/${packageId}`);
      const data = await response.json();

      if (response.ok && data.package) {
        setFormData({
          name: data.package.name,
          type: data.package.type,
          description: data.package.description,
          price: data.package.price.toString(),
          durationDays: data.package.durationDays.toString(),
          isActive: data.package.isActive,
        });
      } else {
        setError("Paket tidak ditemukan");
      }
    } catch (err) {
      setError("Terjadi kesalahan saat memuat paket");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : name === "price" || name === "durationDays"
          ? parseInt(value)
          : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`/api/packages/${packageId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Terjadi kesalahan saat mengubah paket");
        return;
      }

      router.push("/admin/packages");
    } catch (err) {
      setError("Terjadi kesalahan saat mengubah paket");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !formData.name) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="flex-1">
          <header className="bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md p-6 border-b-2 border-blue-200">
            <div className="max-w-2xl mx-auto">
              <h1 className="text-4xl font-bold text-gray-900">Loading...</h1>
            </div>
          </header>
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="flex-1">
        {/* Header */}
        <header className="bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md p-6 border-b-2 border-blue-200">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900">✏️ Edit Paket</h1>
            <p className="text-gray-600 text-sm mt-1">Perbarui informasi paket bimbel</p>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-8">
          <Link
            href="/admin/packages"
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
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition"
                />
              </div>
            </div>

            <div className="mb-8 bg-blue-50 p-4 rounded-lg border-2 border-blue-200">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-5 h-5 rounded border-2 border-blue-500 cursor-pointer accent-blue-600"
                />
                <span className="font-bold text-gray-900">
                  {formData.isActive ? "✓ Paket Aktif" : "✗ Paket Tidak Aktif"}
                </span>
              </label>
              <p className="text-sm text-gray-600 mt-2 ml-8">
                Paket aktif akan ditampilkan kepada calon peserta
              </p>
            </div>

            <div className="flex gap-4 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-400 text-white px-8 py-3 rounded-lg font-bold transition shadow-md hover:shadow-lg"
              >
                {loading ? "⏳ Menyimpan..." : "✅ Simpan Perubahan"}
              </button>
              <Link
                href="/admin/packages"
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
