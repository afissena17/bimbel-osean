"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface BimbelPackage {
  id: string;
  name: string;
  type: string;
  description: string;
  price: number;
  durationDays: number;
}

export default function PackagesPage() {
  const [packages, setPackages] = useState<BimbelPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedType, setSelectedType] = useState<string>("");

  useEffect(() => {
    fetchPackages();
  }, [selectedType]);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const url = new URL("/api/packages", window.location.origin);
      if (selectedType) {
        url.searchParams.set("type", selectedType);
      }

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Terjadi kesalahan");
        return;
      }

      setPackages(data.packages || []);
    } catch (err) {
      setError("Terjadi kesalahan saat memuat paket");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(value);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        {/* Header */}
        <section className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Paket Bimbel</h1>
            <p className="text-lg text-blue-100">Pilih paket yang sesuai dengan impian Anda</p>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 py-12">
          {error && (
            <div className="bg-red-100 border-2 border-red-400 text-red-700 p-4 rounded-lg mb-6 font-medium">
              ⚠️ {error}
            </div>
          )}

          {/* Filter */}
          <div className="mb-10">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Filter Paket</h3>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setSelectedType("")}
                className={`px-6 py-2 rounded-lg font-bold transition transform hover:scale-105 ${
                  selectedType === ""
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-white text-gray-800 border-2 border-gray-200 hover:border-blue-600"
                }`}
              >
                📊 Semua
              </button>
              <button
                onClick={() => setSelectedType("TNI")}
                className={`px-6 py-2 rounded-lg font-bold transition transform hover:scale-105 ${
                  selectedType === "TNI"
                    ? "bg-red-600 text-white shadow-lg"
                    : "bg-white text-gray-800 border-2 border-gray-200 hover:border-red-600"
                }`}
              >
                🎖️ TNI
              </button>
              <button
                onClick={() => setSelectedType("POLRI")}
                className={`px-6 py-2 rounded-lg font-bold transition transform hover:scale-105 ${
                  selectedType === "POLRI"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-white text-gray-800 border-2 border-gray-200 hover:border-blue-600"
                }`}
              >
                🚔 POLRI
              </button>
              <button
                onClick={() => setSelectedType("KEDINASAN")}
                className={`px-6 py-2 rounded-lg font-bold transition transform hover:scale-105 ${
                  selectedType === "KEDINASAN"
                    ? "bg-green-600 text-white shadow-lg"
                    : "bg-white text-gray-800 border-2 border-gray-200 hover:border-green-600"
                }`}
              >
                🏛️ Kedinasan
              </button>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Memuat paket...</p>
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-lg border-2 border-dashed border-gray-300">
              <div className="text-5xl mb-4">📭</div>
              <p className="text-gray-600 text-lg font-medium">Belum ada paket tersedia</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-2 h-full flex flex-col"
                >
                  <div className={`text-white p-6 ${
                    pkg.type === "TNI" ? "bg-gradient-to-r from-red-600 to-red-700" :
                    pkg.type === "POLRI" ? "bg-gradient-to-r from-blue-600 to-blue-700" :
                    "bg-gradient-to-r from-green-600 to-green-700"
                  }`}>
                    <div className="text-3xl mb-2">
                      {pkg.type === "TNI" ? "🎖️" : pkg.type === "POLRI" ? "🚔" : "🏛️"}
                    </div>
                    <h3 className="text-2xl font-bold">{pkg.name}</h3>
                    <p className="text-sm opacity-90 mt-1">{pkg.type}</p>
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-gray-700 mb-6 leading-relaxed flex-1">
                      {pkg.description}
                    </p>

                    <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                      <p className="text-gray-600 text-sm mb-2">Harga</p>
                      <p className="text-3xl font-bold text-blue-600">
                        {formatCurrency(pkg.price)}
                      </p>
                      <p className="text-sm text-gray-600 mt-3">
                        ⏱️ Durasi: {pkg.durationDays} hari ({Math.ceil(pkg.durationDays / 30)} bulan)
                      </p>
                    </div>

                    <Link
                      href="/register"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white text-center py-3 rounded-lg font-bold transition transform hover:scale-105"
                    >
                      Daftar Sekarang →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
