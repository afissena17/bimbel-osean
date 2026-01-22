"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

interface RegistrationDetail {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  address: string;
  city: string;
  province: string;
  zipCode: string;
  currentEducation: string;
  educationYear: number;
  schoolName: string;
  averageScore: number | null;
  parentName: string | null;
  parentPhone: string | null;
  status: string;
  registeredAt: string;
  verifiedAt: string | null;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  bimbelPackage: {
    id: string;
    name: string;
    type: string;
    price: number;
  };
  payments: Array<{
    id: string;
    amount: number;
    status: string;
    paidAt: string | null;
  }>;
}

export default function RegistrationDetail() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [registration, setRegistration] = useState<RegistrationDetail | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    fetchRegistration(token);
  }, [router]);

  const fetchRegistration = async (token: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/registrations/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        setError("Data tidak ditemukan");
        return;
      }

      const data = await response.json();
      setRegistration(data.registration);
      setNewStatus(data.registration.status);
    } catch (err) {
      setError("Terjadi kesalahan");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!registration) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    setUpdating(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/registrations/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Terjadi kesalahan");
        return;
      }

      setRegistration(data.registration);
      setError("");
    } catch (err) {
      setError("Terjadi kesalahan saat mengupdate status");
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "VERIFIED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Memuat...</p>
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="text-red-600 mb-4">Data tidak ditemukan</p>
        <Link href="/admin/dashboard" className="text-blue-600 hover:underline">
          Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  const paidPayment = (registration.payments || []).find((p) => p.status === "SUCCESS");

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/admin/dashboard"
          className="text-blue-600 hover:underline mb-6 inline-block"
        >
          ← Kembali ke Dashboard
        </Link>

        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {registration.fullName}
              </h1>
              <p className="text-gray-600">{registration.email}</p>
            </div>
            <span
              className={`px-4 py-2 rounded-md font-semibold ${getStatusColor(
                registration.status
              )}`}
            >
              {registration.status}
            </span>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-md mb-6">
              {error}
            </div>
          )}

          {/* Status Update Section */}
          <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Update Status Pendaftaran
            </h2>
            <div className="flex gap-4">
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 text-gray-900 font-medium"
              >
                <option value="PENDING">PENDING</option>
                <option value="VERIFIED">VERIFIED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
              <button
                onClick={handleUpdateStatus}
                disabled={updating || newStatus === registration.status}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 font-bold transition shadow-sm"
              >
                {updating ? "Updating..." : "Update Status"}
              </button>
            </div>
          </div>

          {/* Personal Data */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Data Pribadi</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600">Nama Lengkap</p>
                <p className="font-semibold text-gray-900">{registration.fullName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-semibold text-gray-900">{registration.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Nomor Telepon</p>
                <p className="font-semibold text-gray-900">{registration.phone}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Tanggal Lahir</p>
                <p className="font-semibold text-gray-900">
                  {new Date(registration.dateOfBirth).toLocaleDateString("id-ID")}
                </p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-gray-600">Alamat</p>
                <p className="font-semibold text-gray-900">{registration.address}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Kota</p>
                <p className="font-semibold text-gray-900">{registration.city}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Provinsi</p>
                <p className="font-semibold text-gray-900">{registration.province}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Kode Pos</p>
                <p className="font-semibold text-gray-900">{registration.zipCode}</p>
              </div>
            </div>
          </div>

          {/* Education Data */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Data Pendidikan</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600">Tingkat Pendidikan</p>
                <p className="font-semibold text-gray-900">
                  {registration.currentEducation}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Tahun Pendidikan</p>
                <p className="font-semibold text-gray-900">
                  {registration.educationYear}
                </p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-gray-600">Nama Sekolah</p>
                <p className="font-semibold text-gray-900">
                  {registration.schoolName}
                </p>
              </div>
              {registration.averageScore && (
                <div>
                  <p className="text-sm text-gray-600">Rata-rata Nilai</p>
                  <p className="font-semibold text-gray-900">
                    {registration.averageScore}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Parent Info */}
          {(registration.parentName || registration.parentPhone) && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Data Orang Tua</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {registration.parentName && (
                  <div>
                    <p className="text-sm text-gray-600">Nama Orang Tua</p>
                    <p className="font-semibold text-gray-900">
                      {registration.parentName}
                    </p>
                  </div>
                )}
                {registration.parentPhone && (
                  <div>
                    <p className="text-sm text-gray-600">Nomor Telepon Orang Tua</p>
                    <p className="font-semibold text-gray-900">
                      {registration.parentPhone}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Package Info */}
          <div className="mb-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Info Paket Bimbel</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600">Nama Paket</p>
                <p className="font-semibold text-gray-900">
                  {registration.bimbelPackage.name}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Tipe Paket</p>
                <p className="font-semibold text-gray-900">
                  {registration.bimbelPackage.type}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Harga</p>
                <p className="font-semibold text-gray-900">
                  Rp {registration.bimbelPackage.price.toLocaleString("id-ID")}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status Pembayaran</p>
                <p className="font-semibold">
                  {paidPayment ? (
                    <span className="text-green-600">LUNAS</span>
                  ) : (
                    <span className="text-red-600">BELUM DIBAYAR</span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Registration Timeline */}
          <div className="border-t border-gray-200 pt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Timeline</h2>
            <div className="space-y-3">
              <div className="flex gap-4">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                <div>
                  <p className="font-semibold text-gray-900">Pendaftaran</p>
                  <p className="text-sm text-gray-600">
                    {new Date(registration.registeredAt).toLocaleString("id-ID")}
                  </p>
                </div>
              </div>
              {registration.verifiedAt && (
                <div className="flex gap-4">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                  <div>
                    <p className="font-semibold text-gray-900">Verifikasi</p>
                    <p className="text-sm text-gray-600">
                      {new Date(registration.verifiedAt).toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>
              )}
              {paidPayment && (
                <div className="flex gap-4">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                  <div>
                    <p className="font-semibold text-gray-900">Pembayaran</p>
                    <p className="text-sm text-gray-600">
                      {new Date(paidPayment.paidAt!).toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
