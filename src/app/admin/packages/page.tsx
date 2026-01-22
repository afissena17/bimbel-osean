"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface BimbelPackage {
  id: string;
  name: string;
  type: string;
  description: string;
  price: number;
  durationDays: number;
  isActive: boolean;
}

export default function PackagesPage() {
  const router = useRouter();
  const [packages, setPackages] = useState<BimbelPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState("");

  useEffect(() => {
    const authToken = localStorage.getItem("token");
    if (!authToken) {
      router.push("/login");
      return;
    }
    setToken(authToken);
    fetchPackages();
  }, [router]);

  const fetchPackages = async () => {
    try {
      const response = await fetch("/api/packages");
      const data = await response.json();
      setPackages(data.packages || []);
    } catch (err) {
      console.error("Error fetching packages:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (packageId: string) => {
    if (!confirm("Yakin ingin menghapus paket ini?")) return;

    try {
      const response = await fetch(`/api/packages/${packageId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setPackages(packages.filter((p) => p.id !== packageId));
      } else {
        alert("Gagal menghapus paket");
      }
    } catch (err) {
      console.error("Error deleting package:", err);
      alert("Terjadi kesalahan saat menghapus paket");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="flex-1">
        {/* Header */}
        <header className="bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md p-6 border-b-2 border-blue-200">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900">📦 Manajemen Paket</h1>
            <p className="text-gray-600 text-sm mt-1">Kelola paket bimbel sesuai dengan kebutuhan</p>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Daftar Paket Bimbel</h2>
            <Link
              href="/admin/packages/create"
              className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-6 py-3 rounded-lg font-bold transition shadow-md hover:shadow-lg"
            >
              ✨ Buat Paket Baru
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-16">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : packages.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <p className="text-xl text-gray-600 mb-4">📭 Belum ada paket bimbel</p>
              <p className="text-gray-500 mb-6">Buat paket baru untuk memulai mengelola program bimbel</p>
              <Link
                href="/admin/packages/create"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold transition"
              >
                Buat Paket Pertama
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                    <th className="px-6 py-4 text-left text-sm font-bold">📚 Nama Paket</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">🎖️ Tipe</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">💰 Harga</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">⏱️ Durasi</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">✓ Status</th>
                    <th className="px-6 py-4 text-left text-sm font-bold">⚙️ Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {packages.map((pkg, index) => (
                    <tr
                      key={pkg.id}
                      className="border-b border-gray-200 hover:bg-blue-50 transition"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{pkg.name}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${
                          pkg.type === "TNI"
                            ? "bg-red-600"
                            : pkg.type === "POLRI"
                            ? "bg-blue-600"
                            : "bg-green-600"
                        }`}>
                          {pkg.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        Rp{pkg.price.toLocaleString("id-ID")}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">{pkg.durationDays} hari</td>
                      <td className="px-6 py-4 text-sm">
                        {pkg.isActive ? (
                          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold">
                            ✓ Aktif
                          </span>
                        ) : (
                          <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold">
                            ✗ Nonaktif
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm space-x-2">
                        <Link
                          href={`/admin/packages/${pkg.id}/edit`}
                          className="inline-block bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-bold transition"
                        >
                          ✏️ Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(pkg.id)}
                          className="inline-block bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-bold transition"
                        >
                          🗑️ Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
