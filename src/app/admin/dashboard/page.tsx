"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface BimbelPackage {
  id: string;
  name: string;
  type: string;
}

interface Registration {
  id: string;
  fullName: string;
  email: string;
  status: string;
  registeredAt: string;
  user: {
    name: string;
  };
  bimbelPackage: BimbelPackage;
}

interface ClassSchedule {
  id: string;
  title: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  instructor: string;
  location: string;
  bimbelPackageId: string;
}

interface StudentMaterial {
  id: string;
  title: string;
  materialType: string;
  fileUrl: string;
  description: string;
  bimbelPackageId: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState("registrations");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Data States
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [packages, setPackages] = useState<BimbelPackage[]>([]);
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);
  const [materials, setMaterials] = useState<StudentMaterial[]>([]);

  // Selection States for filtering
  const [selectedPackageId, setSelectedPackageId] = useState("");

  // Edit States
  const [editingSchedule, setEditingSchedule] = useState<ClassSchedule | null>(null);
  const [editingMaterial, setEditingMaterial] = useState<StudentMaterial | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      const userData = localStorage.getItem("user");

      if (!token || !userData) {
        router.push("/login");
        return;
      }

      const user = JSON.parse(userData);
      if (user.role !== "ADMIN") {
        router.push("/dashboard");
        return;
      }

      setUser(user);

      // Initial load based on tab
      if (activeTab === "registrations") fetchRegistrations(token);

      // Always fetch packages for dropdowns
      fetchPackages(token);
    };

    checkAuth();
  }, [router, activeTab]);

  // Effects to load data when filters change in specific tabs
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && selectedPackageId) {
      if (activeTab === "schedules") fetchSchedules(token, selectedPackageId);
      if (activeTab === "materials") fetchMaterials(token, selectedPackageId);
    }
  }, [selectedPackageId, activeTab]);


  const fetchPackages = async (token: string) => {
    try {
      const response = await fetch("/api/packages");
      if (response.ok) {
        const data = await response.json();
        setPackages(data.packages || []);
        if ((data.packages || []).length > 0 && !selectedPackageId) {
          setSelectedPackageId(data.packages[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to load packages", err);
    }
  };

  const fetchRegistrations = async (token: string) => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/registrations?limit=50", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setRegistrations(data.registrations || []);
      }
    } catch (err) {
      setError("Gagal memuat data pendaftaran");
    } finally {
      setLoading(false);
    }
  };

  const fetchSchedules = async (token: string, packageId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/class-schedules?packageId=${packageId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setSchedules(data.schedules || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMaterials = async (token: string, packageId: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/materials?packageId=${packageId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setMaterials(data.materials || []);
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

  // Handlers for Forms
  const handleSaveSchedule = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const token = localStorage.getItem("token");

    const endpoint = editingSchedule
      ? `/api/admin/class-schedules/${editingSchedule.id}`
      : "/api/admin/class-schedules";

    const method = editingSchedule ? "PATCH" : "POST";

    try {
      const res = await fetch(endpoint, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          bimbelPackageId: selectedPackageId,
          title: formData.get("title"),
          dayOfWeek: formData.get("dayOfWeek"),
          startTime: formData.get("startTime"),
          endTime: formData.get("endTime"),
          instructor: formData.get("instructor"),
          location: formData.get("location"),
          description: ""
        })
      });

      if (res.ok) {
        alert(editingSchedule ? "Jadwal berhasil diperbarui!" : "Jadwal berhasil ditambahkan!");
        form.reset();
        setEditingSchedule(null);
        fetchSchedules(token!, selectedPackageId);
      } else {
        alert("Gagal menyimpan jadwal");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan");
    }
  };

  const handleSaveMaterial = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const token = localStorage.getItem("token");

    const endpoint = editingMaterial
      ? `/api/admin/materials/${editingMaterial.id}`
      : "/api/admin/materials";

    const method = editingMaterial ? "PATCH" : "POST";

    try {
      const res = await fetch(endpoint, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          bimbelPackageId: selectedPackageId,
          title: formData.get("title"),
          materialType: formData.get("materialType"),
          fileUrl: formData.get("fileUrl"),
          description: formData.get("description"),
          isPublic: true
        })
      });

      if (res.ok) {
        alert(editingMaterial ? "Materi berhasil diperbarui!" : "Materi berhasil ditambahkan!");
        form.reset();
        setEditingMaterial(null);
        fetchMaterials(token!, selectedPackageId);
      } else {
        alert("Gagal menyimpan materi");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan");
    }
  };


  // Delete Handlers
  const handleDeleteSchedule = async (id: string) => {
    if (!confirm("Hapus jadwal ini?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`/api/admin/class-schedules/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setSchedules(schedules.filter(s => s.id !== id));
      } else {
        alert("Gagal menghapus jadwal");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting schedule");
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    if (!confirm("Hapus materi ini?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`/api/admin/materials/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setMaterials(materials.filter(m => m.id !== id));
      } else {
        alert("Gagal menghapus materi");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting material");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "bg-yellow-100 text-yellow-800";
      case "VERIFIED": return "bg-green-100 text-green-800";
      case "REJECTED": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <nav className="w-64 bg-gradient-to-b from-blue-600 to-indigo-600 text-white shadow-lg flex flex-col h-screen fixed">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <Image src="/images/logo.svg" alt="Logo" width={40} height={40} />
            <h1 className="text-2xl font-bold">Bimbel OSEAN</h1>
          </div>
          <p className="text-blue-100 text-sm">Admin Dashboard</p>
        </div>

        <div className="space-y-2 p-6 overflow-y-auto">
          <button onClick={() => setActiveTab("registrations")} className={`block w-full text-left px-4 py-3 rounded-lg transition font-medium ${activeTab === "registrations" ? "bg-white text-blue-900 font-bold shadow-md" : "text-white hover:bg-white hover:bg-opacity-10"}`}>
            📋 Pendaftaran
          </button>
          <button onClick={() => setActiveTab("schedules")} className={`block w-full text-left px-4 py-3 rounded-lg transition font-medium ${activeTab === "schedules" ? "bg-white text-blue-900 font-bold shadow-md" : "text-white hover:bg-white hover:bg-opacity-10"}`}>
            📅 Jadwal Kelas
          </button>
          <button onClick={() => setActiveTab("materials")} className={`block w-full text-left px-4 py-3 rounded-lg transition font-medium ${activeTab === "materials" ? "bg-white text-blue-900 font-bold shadow-md" : "text-white hover:bg-white hover:bg-opacity-10"}`}>
            📚 Materi Belajar
          </button>
          <button onClick={() => setActiveTab("packages")} className={`block w-full text-left px-4 py-3 rounded-lg transition font-medium ${activeTab === "packages" ? "bg-white text-blue-900 font-bold shadow-md" : "text-white hover:bg-white hover:bg-opacity-10"}`}>
            📦 Manajemen Paket
          </button>
          <Link href="/admin/tryouts" className={`block px-4 py-3 rounded-lg transition text-white hover:bg-white hover:bg-opacity-10 font-medium`}>
            📝 Kelola Tryout / CAT
          </Link>
          <Link href="/admin/create-admin" className={`block px-4 py-3 rounded-lg transition text-white hover:bg-white hover:bg-opacity-10 font-medium`}>
            👤 Buat Admin Baru
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        {/* Header */}
        <header className="bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md p-6 border-b-2 border-blue-200">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                {activeTab === "registrations" ? "📋 Data Pendaftaran" :
                  activeTab === "schedules" ? "📅 Kelola Jadwal" :
                    activeTab === "materials" ? "📚 Kelola Materi" : "📦 Manajemen Paket"}
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                {user?.name} | {user?.email}
              </p>
            </div>
            <button onClick={handleLogout} className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-bold transition">
              Logout
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="p-8">
          {error && (
            <div className="bg-red-100 border-2 border-red-400 text-red-700 p-4 rounded-lg mb-6 font-medium">
              ⚠️ {error}
            </div>
          )}

          {activeTab === "registrations" && (
            <div>
              {loading ? (
                <div className="text-center py-8">Loading...</div>
              ) : registrations.length === 0 ? (
                <div className="bg-white rounded-lg p-8 text-center border-2 border-dashed border-gray-300">
                  <p className="text-gray-600 text-lg">📭 Belum ada pendaftaran</p>
                </div>
              ) : (
                <div className="overflow-x-auto bg-white rounded-lg shadow-lg">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                        <th className="px-4 py-3 text-left">Nama</th>
                        <th className="px-4 py-3 text-left">Email</th>
                        <th className="px-4 py-3 text-left">Paket</th>
                        <th className="px-4 py-3 text-left">Status</th>
                        <th className="px-4 py-3 text-left">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.map((reg) => (
                        <tr key={reg.id} className="border-b border-gray-200 hover:bg-blue-50 text-gray-900">
                          <td className="px-4 py-3 font-medium">{reg.fullName}</td>
                          <td className="px-4 py-3">{reg.email}</td>
                          <td className="px-4 py-3">{reg.bimbelPackage.name}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${getStatusColor(reg.status)}`}>
                              {reg.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <Link href={`/admin/registrations/${reg.id}`} className="text-blue-600 font-bold hover:underline">
                              Detail
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* SCHEDULES TAB */}
          {activeTab === "schedules" && (
            <div className="space-y-6">
              {/* Filter & Add Section */}
              {/* Filter & Add Section */}
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-indigo-500">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-gray-900">{editingSchedule ? "Edit Jadwal" : "Tambah Jadwal Baru"}</h3>
                  {editingSchedule && (
                    <button onClick={() => { setEditingSchedule(null); }} className="text-sm text-red-600 underline">Batal Edit</button>
                  )}
                </div>
                <form onSubmit={handleSaveSchedule} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold mb-1 text-gray-900">Pilih Paket Bimbel</label>
                    <select
                      value={selectedPackageId}
                      onChange={(e) => setSelectedPackageId(e.target.value)}
                      className="w-full border border-gray-300 p-2 rounded text-gray-900 bg-white focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">-- Pilih Paket --</option>
                      {packages.map(pkg => (
                        <option key={pkg.id} value={pkg.id}>{pkg.name} ({pkg.type})</option>
                      ))}
                    </select>
                  </div>

                  <input name="title" defaultValue={editingSchedule?.title} placeholder="Mata Pelajaran / Judul" className="border border-gray-300 p-2 rounded w-full text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500" required />
                  <input name="instructor" defaultValue={editingSchedule?.instructor} placeholder="Nama Pengajar" className="border border-gray-300 p-2 rounded w-full text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500" />

                  <div className="grid grid-cols-2 gap-2">
                    <select name="dayOfWeek" defaultValue={editingSchedule?.dayOfWeek} className="border border-gray-300 p-2 rounded w-full text-gray-900 bg-white focus:ring-2 focus:ring-blue-500" required>
                      <option value="">Hari...</option>
                      <option value="Senin">Senin</option>
                      <option value="Selasa">Selasa</option>
                      <option value="Rabu">Rabu</option>
                      <option value="Kamis">Kamis</option>
                      <option value="Jumat">Jumat</option>
                      <option value="Sabtu">Sabtu</option>
                      <option value="Minggu">Minggu</option>
                    </select>
                    <input name="location" defaultValue={editingSchedule?.location} placeholder="Lokasi / Room" className="border border-gray-300 p-2 rounded w-full text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500" />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input type="time" name="startTime" defaultValue={editingSchedule?.startTime} className="border border-gray-300 p-2 rounded w-full text-gray-900 focus:ring-2 focus:ring-blue-500" required />
                    <input type="time" name="endTime" defaultValue={editingSchedule?.endTime} className="border border-gray-300 p-2 rounded w-full text-gray-900 focus:ring-2 focus:ring-blue-500" required />
                  </div>

                  <div className="md:col-span-2">
                    <button type="submit" className={`text-white px-4 py-2 rounded font-bold w-full transition ${editingSchedule ? "bg-orange-500 hover:bg-orange-600" : "bg-indigo-600 hover:bg-indigo-700"}`}>
                      {editingSchedule ? "Update Jadwal" : "+ Tambah Jadwal"}
                    </button>
                  </div>
                </form>
              </div>

              {/* List Section */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-4 text-gray-900">Daftar Jadwal ({schedules.length})</h3>
                {!selectedPackageId ? (
                  <p className="text-gray-600 italic">Silakan pilih paket bimbel di atas untuk melihat jadwal.</p>
                ) : loading ? (
                  <p className="text-gray-900">Loading...</p>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {schedules.map(sch => (
                      <div key={sch.id} className="border border-gray-200 p-4 rounded bg-gray-50 hover:bg-gray-100 transition shadow-sm">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <span className="block text-indigo-800 font-bold">{sch.dayOfWeek}</span>
                            <span className="block text-gray-900 text-sm font-bold">{sch.startTime} - {sch.endTime}</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => { setEditingSchedule(sch); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                              className="text-blue-500 hover:text-blue-700 p-1 hover:bg-blue-50 rounded"
                              title="Edit Jadwal"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDeleteSchedule(sch.id)}
                              className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                              title="Hapus Jadwal"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                        <div className="text-lg font-bold text-gray-900 mb-1">{sch.title}</div>
                        <div className="text-sm text-gray-800 font-medium">Pengajar: {sch.instructor}</div>
                        <div className="text-sm text-gray-800">Lokasi: {sch.location}</div>
                      </div>
                    ))}
                    {schedules.length === 0 && <p className="text-gray-600">Belum ada jadwal untuk paket ini.</p>}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MATERIALS TAB */}
          {activeTab === "materials" && (
            <div className="space-y-6">
              {/* Filter & Add Section */}
              <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-gray-900">{editingMaterial ? "Edit Materi" : "Upload Materi Baru"}</h3>
                  {editingMaterial && (
                    <button onClick={() => { setEditingMaterial(null); }} className="text-sm text-red-600 underline">Batal Edit</button>
                  )}
                </div>
                <form onSubmit={handleSaveMaterial} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold mb-1 text-gray-900">Pilih Paket Bimbel</label>
                    <select
                      value={selectedPackageId}
                      onChange={(e) => setSelectedPackageId(e.target.value)}
                      className="w-full border border-gray-300 p-2 rounded text-gray-900 bg-white focus:ring-2 focus:ring-purple-500"
                      required
                    >
                      <option value="">-- Pilih Paket --</option>
                      {packages.map(pkg => (
                        <option key={pkg.id} value={pkg.id}>{pkg.name} ({pkg.type})</option>
                      ))}
                    </select>
                  </div>

                  <input name="title" defaultValue={editingMaterial?.title} placeholder="Judul Materi" className="border border-gray-300 p-2 rounded w-full text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500" required />
                  <select name="materialType" defaultValue={editingMaterial?.materialType} className="border border-gray-300 p-2 rounded w-full text-gray-900 bg-white focus:ring-2 focus:ring-purple-500" required>
                    <option value="PDF">Dokumen (PDF)</option>
                    <option value="VIDEO">Video</option>
                    <option value="LINK">Link Eksternal</option>
                  </select>

                  <div className="md:col-span-2">
                    <input name="fileUrl" defaultValue={editingMaterial?.fileUrl} placeholder="URL File / Link Video (e.g. Google Drive, YouTube)" className="border border-gray-300 p-2 rounded w-full text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500" required />
                  </div>
                  <div className="md:col-span-2">
                    <input name="description" defaultValue={editingMaterial?.description} placeholder="Deskripsi Singkat (Opsional)" className="border border-gray-300 p-2 rounded w-full text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-purple-500" />
                  </div>

                  <div className="md:col-span-2">
                    <button type="submit" className={`text-white px-4 py-2 rounded font-bold w-full transition ${editingMaterial ? "bg-orange-500 hover:bg-orange-600" : "bg-purple-600 hover:bg-purple-700"}`}>
                      {editingMaterial ? "Update Materi" : "+ Upload Materi"}
                    </button>
                  </div>
                </form>
              </div>

              {/* List Section */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-4 text-gray-900">Daftar Materi ({materials.length})</h3>
                {!selectedPackageId ? (
                  <p className="text-gray-600 italic">Silakan pilih paket bimbel di atas untuk melihat materi.</p>
                ) : loading ? (
                  <p className="text-gray-900">Loading...</p>
                ) : (
                  <div className="space-y-3">
                    {materials.map(mat => (
                      <div key={mat.id} className="border border-gray-200 p-4 rounded bg-gray-50 flex justify-between items-center hover:bg-gray-100 transition shadow-sm group">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold px-2 py-1 bg-purple-100 text-purple-900 rounded">{mat.materialType}</span>
                            <span className="font-bold text-gray-900">{mat.title}</span>
                          </div>
                          <p className="text-sm text-gray-800 font-medium truncate max-w-md mt-1">{mat.description}</p>
                          <a href={mat.fileUrl} target="_blank" className="text-xs text-blue-600 font-bold hover:underline">{mat.fileUrl}</a>
                        </div>
                        <div className="flex gap-2">
                          <a href={mat.fileUrl} target="_blank" className="bg-gray-200 hover:bg-gray-300 text-gray-900 px-3 py-1 rounded text-sm font-bold">Buka</a>
                          <button
                            onClick={() => { setEditingMaterial(mat); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                            className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded text-sm font-bold transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteMaterial(mat.id)}
                            className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded text-sm font-bold transition"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                    {materials.length === 0 && <p className="text-gray-600">Belum ada materi untuk paket ini.</p>}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "packages" && (
            <div className="bg-white rounded-lg p-8 border-t-4 border-blue-600">
              <div className="text-center">
                <div className="text-6xl mb-4">📦</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Manajemen Paket Bimbel</h3>
                <p className="text-gray-700 mb-8 max-w-lg mx-auto">
                  Kelola semua paket bimbel Anda di sini. Anda dapat menambah paket baru, mengedit paket yang ada, atau menghapus paket.
                </p>
                <Link
                  href="/admin/packages"
                  className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold transition transform hover:scale-105"
                >
                  → Kelola Paket
                </Link>
              </div>
            </div>
          )}
        </div>
      </main >
    </div >
  );
}
