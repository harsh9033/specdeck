"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Eye, EyeOff, LogOut, X } from "lucide-react";
import { formatINR } from "@/lib/format";

export interface AdminVehicle {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  type: "Car" | "Bike";
  segment: string;
  priceExShowroom: number;
  fuelType: "Petrol" | "Diesel" | "Electric" | "Hybrid";
  transmission: string;
  specs: {
    engineCC: number;
    powerBhp: number;
    torqueNm: number;
    mileageKmpl: number;
    kerbWeightKg: number;
  };
  imageUrl: string;
  summary: string;
  isPublished: boolean;
}

const EMPTY_FORM = {
  name: "",
  brand: "",
  type: "Car" as "Car" | "Bike",
  segment: "Sedan",
  priceExShowroom: 1500000,
  fuelType: "Petrol" as "Petrol" | "Diesel" | "Electric" | "Hybrid",
  transmission: "Manual",
  engineCC: 1498,
  powerBhp: 150,
  torqueNm: 250,
  mileageKmpl: 18,
  kerbWeightKg: 1300,
  imageUrl: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80",
  summary: "",
  isPublished: true,
};

export default function AdminClient({ initialVehicles }: { initialVehicles: AdminVehicle[] }) {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<AdminVehicle[]>(initialVehicles);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (v: AdminVehicle) => {
    setEditingId(v._id);
    setForm({
      name: v.name,
      brand: v.brand,
      type: v.type,
      segment: v.segment,
      priceExShowroom: v.priceExShowroom,
      fuelType: v.fuelType,
      transmission: v.transmission,
      engineCC: v.specs.engineCC,
      powerBhp: v.specs.powerBhp,
      torqueNm: v.specs.torqueNm,
      mileageKmpl: v.specs.mileageKmpl,
      kerbWeightKg: v.specs.kerbWeightKg,
      imageUrl: v.imageUrl,
      summary: v.summary,
      isPublished: v.isPublished,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name: form.name,
      brand: form.brand,
      type: form.type,
      segment: form.segment,
      priceExShowroom: Number(form.priceExShowroom),
      fuelType: form.fuelType,
      transmission: form.transmission,
      specs: {
        engineCC: Number(form.engineCC),
        powerBhp: Number(form.powerBhp),
        torqueNm: Number(form.torqueNm),
        mileageKmpl: Number(form.mileageKmpl),
        kerbWeightKg: Number(form.kerbWeightKg),
      },
      imageUrl: form.imageUrl,
      summary: form.summary,
      isPublished: form.isPublished,
    };

    const url = editingId ? `/api/vehicles/${editingId}` : "/api/vehicles";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (!res.ok) {
      alert("Error saving vehicle. Check all fields.");
      return;
    }

    const { vehicle } = await res.json();
    if (editingId) {
      setVehicles((prev) => prev.map((v) => (v._id === editingId ? vehicle : v)));
    } else {
      setVehicles((prev) => [vehicle, ...prev]);
    }
    setModalOpen(false);
    router.refresh();
  };

  const togglePublish = async (v: AdminVehicle) => {
    const res = await fetch(`/api/vehicles/${v._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !v.isPublished }),
    });
    if (res.ok) {
      setVehicles((prev) =>
        prev.map((item) => (item._id === v._id ? { ...item, isPublished: !v.isPublished } : item))
      );
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Permanently delete this listing?")) return;
    const res = await fetch(`/api/vehicles/${id}`, { method: "DELETE" });
    if (res.ok) {
      setVehicles((prev) => prev.filter((v) => v._id !== id));
      router.refresh();
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Admin CMS</h1>
          <p className="text-sm text-zinc-500">
            Manage listings, specs, and public visibility ({vehicles.length} total)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800"
          >
            <Plus className="w-4 h-4" /> Add Vehicle
          </button>
          <button
            onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {/* Listings Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-x-auto shadow-sm">
        <table className="w-full text-left text-sm min-w-[700px]">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-xs uppercase text-zinc-500">
            <tr>
              <th className="p-3.5">Vehicle</th>
              <th className="p-3.5">Segment</th>
              <th className="p-3.5">Price</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {vehicles.map((v) => (
              <tr key={v._id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/60">
                <td className="p-3.5">
                  <p className="font-semibold text-zinc-900">{v.name}</p>
                  <p className="text-xs text-zinc-500">{v.brand} • {v.fuelType} • {v.transmission}</p>
                </td>
                <td className="p-3.5 text-zinc-600">{v.type} / {v.segment}</td>
                <td className="p-3.5 font-medium">{formatINR(v.priceExShowroom)}</td>
                <td className="p-3.5">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      v.isPublished
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {v.isPublished ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-1.5">
                  <button
                    onClick={() => togglePublish(v)}
                    title={v.isPublished ? "Unpublish" : "Publish"}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    {v.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {v.isPublished ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    onClick={() => openEdit(v)}
                    className="inline-flex items-center p-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    title="Edit"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(v._id)}
                    className="inline-flex items-center p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{editingId ? "Edit Vehicle" : "Add New Vehicle"}</h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-600 mb-1">Model Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Brand</label>
                <input
                  required
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as "Car" | "Bike" })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-white"
                >
                  <option value="Car">Car</option>
                  <option value="Bike">Bike</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Segment</label>
                <input
                  required
                  value={form.segment}
                  onChange={(e) => setForm({ ...form, segment: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Ex-Showroom Price (INR)</label>
                <input
                  type="number"
                  required
                  value={form.priceExShowroom}
                  onChange={(e) => setForm({ ...form, priceExShowroom: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Fuel Type</label>
                <select
                  value={form.fuelType}
                  onChange={(e) =>
                    setForm({ ...form, fuelType: e.target.value as AdminVehicle["fuelType"] })
                  }
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg bg-white"
                >
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Transmission</label>
                <input
                  required
                  value={form.transmission}
                  onChange={(e) => setForm({ ...form, transmission: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Engine CC</label>
                <input
                  type="number"
                  required
                  value={form.engineCC}
                  onChange={(e) => setForm({ ...form, engineCC: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Power (bhp)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={form.powerBhp}
                  onChange={(e) => setForm({ ...form, powerBhp: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Torque (Nm)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={form.torqueNm}
                  onChange={(e) => setForm({ ...form, torqueNm: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Mileage / Range</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={form.mileageKmpl}
                  onChange={(e) => setForm({ ...form, mileageKmpl: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1">Kerb Weight (kg)</label>
                <input
                  type="number"
                  required
                  value={form.kerbWeightKg}
                  onChange={(e) => setForm({ ...form, kerbWeightKg: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-600 mb-1">Image URL</label>
                <input
                  required
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-600 mb-1">Summary</label>
                <textarea
                  required
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-lg"
                />
              </div>
              <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  className="w-4 h-4 accent-zinc-900"
                />
                Publish immediately to public directory
              </label>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-zinc-200 text-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-zinc-900 text-white font-medium disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Listing"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}