"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface Registration {
  id: string;
  fullName: string;
  status: string;
  registeredAt: string;
  bimbelPackageId: string;
  bimbelPackage: {
    id: string;
    name: string;
    type: string;
    classSchedules: ClassSchedule[];
    materials: StudentMaterial[];
  };
  materials: StudentMaterial[];
  payments: Array<{
    id: string;
    status: string;
    amount: number;
  }>;
}

interface ClassSchedule {
  id: string;
  title: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  instructor?: string;
  location?: string;
}

interface StudentMaterial {
  id: string;
  title: string;
  description?: string;
  materialType: string;
  fileUrl: string;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [classSchedules, setClassSchedules] = useState<ClassSchedule[]>([]);
  const [materials, setMaterials] = useState<StudentMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const handlePaymentCallback = async () => {
      // Check if coming from Midtrans callback
      const searchParams = new URLSearchParams(window.location.search);
      const orderId = searchParams.get("order_id");
      const statusCode = searchParams.get("status_code");
      const transactionStatus = searchParams.get("transaction_status");

      if (orderId && statusCode && transactionStatus) {
        console.log("Payment callback detected:", {
          orderId,
          statusCode,
          transactionStatus,
        });

        // Call API to update payment status based on callback
        try {
          const response = await fetch("/api/payments/confirm", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            body: JSON.stringify({
              orderId,
              statusCode,
              transactionStatus,
            }),
          });

          if (response.ok) {
            console.log("Payment confirmed successfully");
            // Remove query params from URL
            window.history.replaceState({}, document.title, "/dashboard");
            // Refresh registration data
            const token = localStorage.getItem("token");
            if (token) {
              await fetchRegistration(token);
            }
          }
        } catch (err) {
          console.error("Error confirming payment:", err);
        }
      }

      // Original auth check
      const checkAuth = () => {
        const token = localStorage.getItem("token");
        const userData = localStorage.getItem("user");

        if (!token || !userData) {
          router.push("/login");
          return;
        }

        const user = JSON.parse(userData);
        if (user.role === "ADMIN") {
          router.push("/admin/dashboard");
          return;
        }

        setUser(user);
        fetchRegistration(token);
      };

      checkAuth();
    };

    handlePaymentCallback();
  }, [router]);

  const fetchRegistration = async (token: string) => {
    try {
      const response = await fetch("/api/registrations", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 404) {
        setLoading(false);
        return;
      }

      if (!response.ok) {
        setError("Gagal memuat data pendaftaran");
        return;
      }

      const data = await response.json();
      setRegistration(data.registration);

      if (data.registration.bimbelPackage) {
        setClassSchedules(data.registration.bimbelPackage.classSchedules || []);
        const allMaterials = [
          ...(data.registration.bimbelPackage.materials || []),
          ...(data.registration.materials || [])
        ];
        // Sort materials by creation date (newest first)
        allMaterials.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setMaterials(allMaterials);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "VERIFIED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      case "SUCCESS":
        return "bg-green-100 text-green-800";
      case "FAILED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Memuat...</p>
          </div>
        </main>
      </div>
    );
  }

  const paidPayment = registration?.payments?.find((p) => p.status === "SUCCESS");

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <nav className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="font-bold text-xl">Bimbel OSEAN - Dashboard</div>
            <div className="flex items-center gap-4">
              <span className="font-medium">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg font-medium transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Selamat datang, {user?.name}! 👋
          </h1>
          <p className="text-gray-600">
            {registration?.status === "VERIFIED"
              ? "Selamat belajar! Akses materi dan jadwal Anda di bawah ini."
              : "Kelola data pendaftaran dan pembayaran Anda di sini."}
          </p></div>

        {!registration ? (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 p-10 rounded-lg">
            <div className="text-center">
              <div className="text-6xl mb-4">📝</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Belum ada pendaftaran
              </h2>
              <p className="text-gray-700 mb-8 max-w-lg mx-auto">
                Anda belum melakukan pendaftaran untuk paket bimbel. Silakan daftar
                sekarang untuk memilih paket yang sesuai dengan kebutuhan Anda.
              </p>
              <Link
                href="/registration"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold transition transform hover:scale-105"
              >
                Daftar Sekarang →
              </Link>
            </div>
          </div>
        ) : (
          registration.status === "VERIFIED" ? (

            // VERIFIED VIEW: Schedule & Materials First
            <div className="space-y-8">
              {/* 0. Tryout / CAT Section */}
              <div className="bg-white rounded-lg shadow-lg p-8 border-t-4 border-yellow-500">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      💻 Tryout / Simulasi CAT
                    </h2>
                    <p className="text-gray-600">
                      Uji kemampuanmu dengan simulasi ujian berbasis komputer (CAT).
                      Tersedia berbagai paket soal SKD, TPA, dan Psikotes.
                    </p>
                  </div>
                  <Link
                    href="/dashboard/tryouts"
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-8 py-3 rounded-lg font-bold transition shadow-md hover:shadow-lg transform hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    Mulai Tryout →
                  </Link>
                </div>
              </div>

              {/* 1. Class Schedules Section */}
              {classSchedules.length > 0 && (
                <div className="bg-white rounded-lg shadow-lg p-8 border-t-4 border-indigo-600">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">
                      📅 Jadwal Kelas Minggu Ini
                    </h2>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Helper to group schedules */}
                    {(() => {
                      const dayOrder = ["SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU", "MINGGU"];
                      const groupedSchedules = classSchedules.reduce((acc, schedule) => {
                        const day = schedule.dayOfWeek;
                        if (!acc[day]) acc[day] = [];
                        acc[day].push(schedule);
                        return acc;
                      }, {} as Record<string, typeof classSchedules>);

                      const sortedDays = Object.keys(groupedSchedules).sort(
                        (a, b) => dayOrder.indexOf(a.toUpperCase()) - dayOrder.indexOf(b.toUpperCase())
                      );

                      return sortedDays.map((day) => (
                        <div key={day} className="bg-gray-50 p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition">
                          <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-3">
                            <span className="bg-indigo-100 text-indigo-800 text-lg font-bold px-4 py-1 rounded-full uppercase">
                              {day}
                            </span>
                            <span className="text-xs text-gray-400 font-medium">
                              {groupedSchedules[day].length} Kelas
                            </span>
                          </div>

                          <div className="space-y-4">
                            {groupedSchedules[day]
                              .sort((a, b) => a.startTime.localeCompare(b.startTime)) // Sort by time
                              .map((schedule) => (
                                <div key={schedule.id} className="relative pl-4 border-l-4 border-indigo-200 hover:border-indigo-400 transition-colors">
                                  <div className="flex justify-between items-baseline mb-1">
                                    <h4 className="font-bold text-gray-900 leading-tight">{schedule.title}</h4>
                                    <span className="text-indigo-600 text-xs font-bold whitespace-nowrap ml-2">
                                      {schedule.startTime} - {schedule.endTime}
                                    </span>
                                  </div>

                                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                                    {schedule.instructor && (
                                      <p className="text-gray-500 text-xs flex items-center gap-1">
                                        👤 {schedule.instructor}
                                      </p>
                                    )}
                                    {schedule.location && (
                                      <p className="text-gray-500 text-xs flex items-center gap-1">
                                        📍 {schedule.location}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              )}

              {/* 2. Student Materials Section */}
              {materials.length > 0 && (
                <div className="bg-white rounded-lg shadow-lg p-8 border-t-4 border-purple-600">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">
                      📚 Materi Belajar
                    </h2>
                  </div>
                  <div className="space-y-4">
                    {materials.map((material) => (
                      <div key={material.id} className="bg-gray-50 p-6 rounded-lg border border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 hover:bg-gray-100 transition">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${material.materialType === 'VIDEO' ? 'bg-red-100 text-red-800' :
                              material.materialType === 'PDF' ? 'bg-orange-100 text-orange-800' :
                                'bg-blue-100 text-blue-800'
                              }`}>
                              {material.materialType}
                            </span>
                            <h3 className="font-bold text-lg text-gray-900">{material.title}</h3>
                          </div>
                          {material.description && <p className="text-gray-600 text-sm">{material.description}</p>}
                        </div>
                        <a
                          href={material.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-lg font-bold transition flex items-center gap-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                        >
                          {material.materialType === 'VIDEO' ? '▶️ Tonton' : '⬇️ Download'}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Collapsible Registration & Payment Info */}
              <details className="group bg-white rounded-lg shadow-sm border border-gray-200">
                <summary className="list-none flex flex-wrap items-center cursor-pointer focus-visible:outline-none focus-visible:ring focus-visible:ring-pink-500 rounded-lg group-open:rounded-b-none group-open:z-[1] relative p-6 bg-gray-50 text-gray-700 font-semibold hover:bg-gray-100 transition">
                  <h3 className="flex flex-1 gap-2 items-center">
                    ℹ️ Detail Pendaftaran & Pembayaran
                  </h3>
                  <div className="flex w-10 items-center justify-center">
                    <div className="border-8 border-transparent border-l-gray-600 ml-2 group-open:rotate-90 transition-transform origin-left" />
                  </div>
                </summary>
                <div className="p-8 border-t border-gray-200 space-y-8">
                  {/* Registration Status (Moved here) */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold text-gray-900">
                        Status Pendaftaran
                      </h2>
                      <span className="inline-block px-4 py-2 rounded-lg font-bold text-sm bg-green-100 text-green-800">
                        ✅ Terverifikasi
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                      <div>
                        <p className="text-gray-600 text-sm font-medium mb-1">Nama Lengkap</p>
                        <p className="font-bold text-gray-900">{registration.fullName}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-sm font-medium mb-1">Paket Bimbel</p>
                        <p className="font-bold text-gray-900">{registration.bimbelPackage.name}</p>
                      </div>
                    </div>
                  </div>

                  {/* Payment Status (Moved here) */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold text-gray-900">
                        Riwayat Pembayaran
                      </h2>
                    </div>
                    <div className="space-y-4">
                      {registration.payments.map((payment) => (
                        <div
                          key={payment.id}
                          className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex justify-between items-center"
                        >
                          <div>
                            <p className="font-bold text-gray-900">
                              Rp {payment.amount.toLocaleString("id-ID")}
                            </p>
                            <p className="text-xs text-gray-600">
                              Status: {payment.status}
                            </p>
                          </div>
                          {payment.status === "SUCCESS" && (
                            <button
                              onClick={async () => {
                                try {
                                  const token = localStorage.getItem("token");
                                  const res = await fetch(`/api/payments/invoice?id=${payment.id}`, {
                                    headers: { Authorization: `Bearer ${token}` }
                                  });
                                  if (!res.ok) throw new Error("Gagal");
                                  const html = await res.text();
                                  const w = window.open("", "_blank");
                                  if (w) { w.document.write(html); w.document.close(); }
                                } catch (e) { alert("Gagal buka invoice"); }
                              }}
                              className="text-green-600 hover:text-green-800 text-sm font-bold flex items-center gap-1"
                            >
                              📄 Lihat Invoice
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </details>
            </div>
          ) : (
            // PENDING / REJECTED VIEW: Keep original layout (Registration & Payment Priority)
            <div className="space-y-8">
              {/* Registration Status */}
              <div className="bg-white rounded-lg shadow-lg p-8 border-t-4 border-blue-600">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Status Pendaftaran
                  </h2>
                  <div className="text-3xl">📋</div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <p className="text-gray-600 text-sm font-medium mb-2">Nama Lengkap</p>
                    <p className="text-xl font-bold text-gray-900">
                      {registration.fullName}
                    </p>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-lg">
                    <p className="text-gray-600 text-sm font-medium mb-2">Status</p>
                    <span
                      className={`inline-block px-4 py-2 rounded-lg font-bold text-sm ${getStatusColor(
                        registration.status
                      )}`}
                    >
                      {registration.status === "PENDING" ? "⏳ Menunggu" :
                        registration.status === "REJECTED" ? "❌ Ditolak" : registration.status}
                    </span>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-lg">
                    <p className="text-gray-600 text-sm font-medium mb-2">Paket Bimbel</p>
                    <div>
                      <p className="text-xl font-bold text-gray-900">
                        {registration.bimbelPackage.name}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Tipe: {registration.bimbelPackage.type}
                      </p>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-lg">
                    <p className="text-gray-600 text-sm font-medium mb-2">Tanggal Daftar</p>
                    <p className="text-xl font-bold text-gray-900">
                      {new Date(registration.registeredAt).toLocaleDateString(
                        "id-ID",
                        { year: "numeric", month: "long", day: "numeric" }
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Status */}
              <div className="bg-white rounded-lg shadow-lg p-8 border-t-4 border-green-600">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Status Pembayaran
                  </h2>
                  <div className="text-3xl">💳</div>
                </div>

                {registration.payments.length === 0 ? (
                  <div className="bg-gradient-to-br from-green-50 to-blue-50 text-center py-12 rounded-lg border-2 border-dashed border-green-200">
                    <p className="text-lg text-gray-700 mb-6 font-medium">
                      Belum ada pembayaran. Lakukan pembayaran sekarang untuk menyelesaikan
                      pendaftaran.
                    </p>
                    <Link
                      href="/payment"
                      className="inline-block bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold transition transform hover:scale-105"
                    >
                      💰 Lakukan Pembayaran
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {registration.payments.map((payment) => (
                      <div
                        key={payment.id}
                        className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 flex justify-between items-center hover:bg-gray-100 transition"
                      >
                        <div>
                          <p className="text-2xl font-bold text-gray-900">
                            Rp {payment.amount.toLocaleString("id-ID")}
                          </p>
                          <p className="text-sm text-gray-600 mt-2">
                            Status:{" "}
                            <span
                              className={`font-bold ${getStatusColor(
                                payment.status
                              )}`}
                            >
                              {payment.status === "PENDING" ? "⏳ Menunggu" :
                                payment.status === "SUCCESS" ? "✅ Berhasil" :
                                  payment.status === "FAILED" ? "❌ Gagal" : payment.status}
                            </span>
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {payment.status === "SUCCESS" && (
                            <button
                              onClick={async () => {
                                try {
                                  const token = localStorage.getItem("token");
                                  const res = await fetch(`/api/payments/invoice?id=${payment.id}`, {
                                    headers: {
                                      Authorization: `Bearer ${token}`
                                    }
                                  });

                                  if (!res.ok) throw new Error("Gagal mengambil invoice");

                                  const html = await res.text();
                                  const newWindow = window.open("", "_blank");
                                  if (newWindow) {
                                    newWindow.document.write(html);
                                    newWindow.document.close();
                                  }
                                } catch (err) {
                                  alert("Gagal membuka invoice");
                                  console.error(err);
                                }
                              }}
                              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-bold transition text-sm flex items-center gap-1"
                            >
                              <span>📄</span> Invoice
                            </button>
                          )}
                          {payment.status === "PENDING" && (
                            <Link
                              href="/payment"
                              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold transition"
                            >
                              Bayar Ulang
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Received Alert */}
              {registration.status === "PENDING" && paidPayment && (
                <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg shadow-md mb-8">
                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-full">
                      <span className="text-2xl">⏳</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-blue-900">Pembayaran Diterima, Menunggu Verifikasi</h3>
                      <p className="text-blue-700 mt-1">
                        Terima kasih! Pembayaran Anda telah kami terima (LUNAS).
                        Tim admin kami sedang memverifikasi data Anda.
                        Akses ke Jadwal Kelas dan Materi Belajar akan terbuka otomatis setelah verifikasi selesai (biasanya 1x24 jam).
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )


        )}
      </main>
    </div>
  );
}
