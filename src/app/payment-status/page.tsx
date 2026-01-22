"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Link from "next/link";

export default function PaymentStatusPage() {
  const router = useRouter();
  const [paymentStatus, setPaymentStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState("");

  useEffect(() => {
    const authToken = localStorage.getItem("token");
    if (!authToken) {
      router.push("/login");
      return;
    }

    setToken(authToken);
    fetchPaymentStatus(authToken);
  }, [router]);

  const fetchPaymentStatus = async (authToken: string) => {
    try {
      const response = await fetch("/api/payments/status", {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!response.ok) {
        setLoading(false);
        return;
      }

      const data = await response.json();
      setPaymentStatus(data.payment);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "bg-green-100 text-green-800 border-green-300";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "FAILED":
        return "bg-red-100 text-red-800 border-red-300";
      case "EXPIRED":
        return "bg-orange-100 text-orange-800 border-orange-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return "✓";
      case "PENDING":
        return "⏳";
      case "FAILED":
        return "✗";
      case "EXPIRED":
        return "⌛";
      default:
        return "?";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Memuat status pembayaran...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!paymentStatus) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-12">
          <div className="bg-yellow-50 border-2 border-yellow-200 p-6 rounded-lg text-center">
            <p className="text-yellow-800 font-semibold">ℹ️ Belum ada data pembayaran</p>
            <Link
              href="/payment"
              className="mt-4 inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold"
            >
              Lanjut ke Pembayaran
            </Link>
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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📊 Status Pembayaran</h1>
          <p className="text-gray-600">Lihat status pembayaran Anda</p>
        </div>

        <div className={`border-l-4 p-6 rounded-lg mb-8 ${getStatusColor(paymentStatus.status)}`}>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">{getStatusIcon(paymentStatus.status)}</span>
            <div>
              <p className="font-bold text-lg">Status Pembayaran</p>
              <p className="text-sm">{paymentStatus.status}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 border-t-4 border-blue-600">
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Order ID:</span>
              <span className="font-semibold text-gray-900">{paymentStatus.midtransOrderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Jumlah:</span>
              <span className="font-semibold text-gray-900">
                Rp{paymentStatus.amount.toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tanggal:</span>
              <span className="font-semibold text-gray-900">
                {new Date(paymentStatus.createdAt).toLocaleDateString("id-ID")}
              </span>
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            {paymentStatus.status === "SUCCESS" ? (
              <Link
                href="/dashboard"
                className="flex-1 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-bold text-center transition"
              >
                ✓ Lanjut ke Dashboard
              </Link>
            ) : (
              <Link
                href="/payment"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold text-center transition"
              >
                Coba Pembayaran Lagi
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
