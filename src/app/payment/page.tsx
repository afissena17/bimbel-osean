"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

declare global {
  interface Window {
    snap: any;
  }
}

export default function PaymentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [registration, setRegistration] = useState<any>(null);
  const [token, setToken] = useState("");

  useEffect(() => {
    const authToken = localStorage.getItem("token");
    if (!authToken) {
      router.push("/login");
      return;
    }

    setToken(authToken);
    fetchRegistration(authToken);

    // Load Midtrans snap script
    const script = document.createElement("script");
    script.src = "https://app.sandbox.midtrans.com/snap/snap.js";
    script.setAttribute(
      "data-client-key",
      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || ""
    );
    document.body.appendChild(script);
  }, [router]);

  const fetchRegistration = async (authToken: string) => {
    try {
      const response = await fetch("/api/registrations", {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        setError("Pendaftaran tidak ditemukan");
        return;
      }

      const data = await response.json();
      setRegistration(data.registration);
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan");
    }
  };

  const handlePayment = async () => {
    if (!registration) {
      setError("Data pendaftaran tidak ditemukan");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Terjadi kesalahan");
        return;
      }

      // Trigger Midtrans snap
      if (window.snap) {
        window.snap.pay(data.payment.snapToken, {
          onSuccess: function (result: any) {
            console.log("Payment success:", result);
            alert("✅ Pembayaran berhasil! Anda akan diarahkan ke dashboard.");
            // Gunakan window.location.origin untuk dynamic URL
            setTimeout(() => {
              window.location.href = window.location.origin + "/dashboard";
            }, 2000);
          },
          onPending: function (result: any) {
            console.log("Payment pending:", result);
            alert("⏳ Pembayaran sedang diproses. Anda akan diarahkan ke dashboard.");
            setTimeout(() => {
              window.location.href = window.location.origin + "/dashboard";
            }, 3000);
          },
          onError: function (result: any) {
            console.log("Payment error:", result);
            setError("❌ Pembayaran gagal. Silakan coba lagi.");
            setLoading(false);
          },
          onClose: function () {
            console.log("Payment popup closed by user");
            setError("ℹ️ Popup pembayaran ditutup. Coba lagi jika ingin melanjutkan pembayaran.");
            setLoading(false);
          },
        });
      } else {
        setError("❌ Snap Midtrans belum loaded. Refresh halaman dan coba lagi.");
        setLoading(false);
      }
    } catch (err) {
      setError("Terjadi kesalahan saat membuat transaksi");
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

  if (!registration) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            {error ? (
              <div className="bg-red-100 border-2 border-red-400 text-red-700 p-6 rounded-lg font-medium">
                ⚠️ {error}
              </div>
            ) : (
              <div>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600 font-medium">Memuat...</p>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">💳 Pembayaran</h1>
          <p className="text-gray-600">Selesaikan pembayaran untuk melanjutkan pendaftaran</p>
        </div>

        {error && (
          <div className="bg-red-100 border-2 border-red-400 text-red-700 p-4 rounded-lg mb-6 font-medium">
            ⚠️ {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-8 border-t-4 border-green-600">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            📋 Ringkasan Pembayaran
          </h2>

          <div className="space-y-4 mb-8 border-b-2 border-gray-200 pb-8">
            <div className="flex justify-between bg-gray-50 p-4 rounded-lg">
              <span className="text-gray-700 font-medium">Paket Bimbel:</span>
              <span className="font-bold text-gray-900">
                {registration.bimbelPackage.name} ({registration.bimbelPackage.type})
              </span>
            </div>

            <div className="flex justify-between bg-gray-50 p-4 rounded-lg">
              <span className="text-gray-700 font-medium">Durasi:</span>
              <span className="font-bold text-gray-900">
                {registration.bimbelPackage.durationDays} hari ({Math.ceil(registration.bimbelPackage.durationDays / 30)} bulan)
              </span>
            </div>

            <div className="flex justify-between bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg border-2 border-green-200">
              <span className="font-bold text-gray-900 text-lg">Total Pembayaran:</span>
              <span className="font-bold text-green-600 text-xl">
                {formatCurrency(registration.bimbelPackage.price)}
              </span>
            </div>
          </div>

          <p className="text-gray-700 text-base mb-8 bg-blue-50 p-4 rounded-lg border border-blue-200">
            ℹ️ Klik tombol di bawah untuk melanjutkan pembayaran. Anda akan diarahkan ke halaman pembayaran <strong>Midtrans</strong> yang aman dan terpercaya.
          </p>

          <button
            onClick={handlePayment}
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-500 text-white py-4 rounded-lg font-bold text-lg transition transform hover:scale-105"
          >
            {loading ? "⏳ Memproses..." : "✓ Lanjutkan ke Pembayaran"}
          </button>

          <div className="mt-8 p-6 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
            <p className="text-sm text-gray-700 leading-relaxed">
              <strong className="text-gray-900">📌 Catatan Penting:</strong> Pembayaran akan memproses otomatis setelah Anda menyelesaikan transaksi di halaman pembayaran. Status pendaftaran Anda akan diupdate menjadi "✅ Terverifikasi" setelah pembayaran sukses. Jika ada masalah, hubungi customer service kami.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
