"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X, ArrowRightLeft } from "lucide-react";
import { formatINR } from "@/lib/format";

export interface VehicleItem {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  type: "Car" | "Bike";
  segment: string;
  priceExShowroom: number;
  fuelType: string;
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
}

export default function DirectoryClient({ vehicles }: { vehicles: VehicleItem[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [type, setType] = useState(searchParams.get("type") || "");
  const [brand, setBrand] = useState(searchParams.get("brand") || "");
  const [fuelType, setFuelType] = useState(searchParams.get("fuelType") || "");
  const [transmission, setTransmission] = useState(searchParams.get("transmission") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "price_asc");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);

  const brands = useMemo(() => Array.from(new Set(vehicles.map((v) => v.brand))).sort(), [vehicles]);

  const updateURL = (next: Record<string, string>) => {
    const params = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    router.replace(`/?${params.toString()}`, { scroll: false });
  };

  const applyFilter = (key: string, value: string) => {
    const state = { q, type, brand, fuelType, transmission, maxPrice, sort, [key]: value };
    if (key === "q") setQ(value);
    if (key === "type") setType(value);
    if (key === "brand") setBrand(value);
    if (key === "fuelType") setFuelType(value);
    if (key === "transmission") setTransmission(value);
    if (key === "maxPrice") setMaxPrice(value);
    if (key === "sort") setSort(value);
    updateURL(state);
  };

  const clearAll = () => {
    setQ("");
    setType("");
    setBrand("");
    setFuelType("");
    setTransmission("");
    setMaxPrice("");
    setSort("price_asc");
    router.replace("/", { scroll: false });
  };

  const filtered = useMemo(() => {
    return vehicles
      .filter((v) => {
        if (q && !`${v.name} ${v.brand} ${v.segment}`.toLowerCase().includes(q.toLowerCase())) return false;
        if (type && v.type !== type) return false;
        if (brand && v.brand !== brand) return false;
        if (fuelType && v.fuelType !== fuelType) return false;
        if (transmission && v.transmission !== transmission) return false;
        if (maxPrice && v.priceExShowroom > Number(maxPrice)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sort === "price_desc") return b.priceExShowroom - a.priceExShowroom;
        if (sort === "power_desc") return b.specs.powerBhp - a.specs.powerBhp;
        if (sort === "mileage_desc") return b.specs.mileageKmpl - a.specs.mileageKmpl;
        return a.priceExShowroom - b.priceExShowroom;
      });
  }, [vehicles, q, type, brand, fuelType, transmission, maxPrice, sort]);

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : prev.length < 3 ? [...prev, slug] : prev
    );
  };

  const activeChips = [
    type && { key: "type", label: type },
    brand && { key: "brand", label: brand },
    fuelType && { key: "fuelType", label: fuelType },
    transmission && { key: "transmission", label: transmission },
    maxPrice && { key: "maxPrice", label: `Under ${formatINR(Number(maxPrice))}` },
  ].filter(Boolean) as { key: string; label: string }[];

  return (
    <div className="space-y-6">
      {/* Search + Quick-Filter Pills */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => applyFilter("q", e.target.value)}
              placeholder="Search by model, brand, or segment (e.g. Verna, SUV, Duke)..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => applyFilter("sort", e.target.value)}
            className="px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white"
          >
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="power_desc">Power: High to Low</option>
            <option value="mileage_desc">Mileage: High to Low</option>
          </select>
        </div>

        {/* Quick-Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-zinc-500 font-medium">Quick filters:</span>
          <button
            onClick={() => applyFilter("maxPrice", maxPrice === "1500000" ? "" : "1500000")}
            className={`px-3 py-1 rounded-full border ${maxPrice === "1500000" ? "bg-zinc-900 text-white border-zinc-900" : "border-zinc-200 hover:bg-zinc-100"}`}
          >
            Under ₹15 Lakh
          </button>
          <button
            onClick={() => applyFilter("type", type === "Car" ? "" : "Car")}
            className={`px-3 py-1 rounded-full border ${type === "Car" ? "bg-zinc-900 text-white border-zinc-900" : "border-zinc-200 hover:bg-zinc-100"}`}
          >
            Cars
          </button>
          <button
            onClick={() => applyFilter("type", type === "Bike" ? "" : "Bike")}
            className={`px-3 py-1 rounded-full border ${type === "Bike" ? "bg-zinc-900 text-white border-zinc-900" : "border-zinc-200 hover:bg-zinc-100"}`}
          >
            Bikes
          </button>
          <button
            onClick={() => applyFilter("transmission", transmission === "Manual" ? "" : "Manual")}
            className={`px-3 py-1 rounded-full border ${transmission === "Manual" ? "bg-zinc-900 text-white border-zinc-900" : "border-zinc-200 hover:bg-zinc-100"}`}
          >
            Manual
          </button>
          <button
            onClick={() => applyFilter("fuelType", fuelType === "Electric" ? "" : "Electric")}
            className={`px-3 py-1 rounded-full border ${fuelType === "Electric" ? "bg-zinc-900 text-white border-zinc-900" : "border-zinc-200 hover:bg-zinc-100"}`}
          >
            Electric
          </button>
        </div>
      </div>

      {/* Main Layout: Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Faceted Sidebar */}
        <aside className="bg-white border border-zinc-200 rounded-xl p-4 h-fit space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </h2>
            {activeChips.length > 0 && (
              <button onClick={clearAll} className="text-xs text-red-600 hover:underline">
                Clear all
              </button>
            )}
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">Brand</label>
              <select
                value={brand}
                onChange={(e) => applyFilter("brand", e.target.value)}
                className="w-full p-2 border border-zinc-200 rounded-lg bg-white"
              >
                <option value="">All Brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">Fuel Type</label>
              <select
                value={fuelType}
                onChange={(e) => applyFilter("fuelType", e.target.value)}
                className="w-full p-2 border border-zinc-200 rounded-lg bg-white"
              >
                <option value="">All Fuel Types</option>
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">Transmission</label>
              <select
                value={transmission}
                onChange={(e) => applyFilter("transmission", e.target.value)}
                className="w-full p-2 border border-zinc-200 rounded-lg bg-white"
              >
                <option value="">All Transmissions</option>
                <option value="Manual">Manual</option>
                <option value="DCT">DCT</option>
                <option value="Torque Converter">Torque Converter</option>
                <option value="Automatic">Automatic</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">Max Budget</label>
              <select
                value={maxPrice}
                onChange={(e) => applyFilter("maxPrice", e.target.value)}
                className="w-full p-2 border border-zinc-200 rounded-lg bg-white"
              >
                <option value="">Any Budget</option>
                <option value="400000">Under ₹4 Lakh</option>
                <option value="1500000">Under ₹15 Lakh</option>
                <option value="2000000">Under ₹20 Lakh</option>
                <option value="3000000">Under ₹30 Lakh</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-zinc-600">
              Showing <span className="font-semibold text-zinc-900">{filtered.length}</span> vehicles
            </p>
            <div className="flex flex-wrap gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  onClick={() => applyFilter(chip.key, "")}
                  className="inline-flex items-center gap-1 text-xs bg-zinc-100 text-zinc-800 px-2.5 py-1 rounded-full hover:bg-zinc-200"
                >
                  {chip.label} <X className="w-3 h-3" />
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center text-zinc-500">
              No vehicles match your filters. Try clearing one or two filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((v) => {
                const isSelected = compareSlugs.includes(v.slug);
                return (
                  <div
                    key={v._id}
                    className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                  >
                    <div className="relative h-44 bg-zinc-100">
                      <img src={v.imageUrl} alt={v.name} className="w-full h-full object-cover" />
                      <span className="absolute top-2.5 left-2.5 bg-zinc-900/80 text-white text-xs px-2 py-0.5 rounded-md">
                        {v.segment}
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <p className="text-xs text-zinc-500 font-medium">{v.brand}</p>
                        <h3 className="font-semibold text-zinc-900 leading-snug">{v.name}</h3>
                        <p className="text-base font-bold text-zinc-900 mt-1">
                          {formatINR(v.priceExShowroom)}
                          <span className="text-xs font-normal text-zinc-500 ml-1">ex-showroom</span>
                        </p>
                        <p className="text-xs text-zinc-600 mt-2">
                          {v.specs.powerBhp} bhp • {v.specs.torqueNm} Nm • {v.transmission} • {v.fuelType}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-zinc-100">
                        <Link
                          href={`/vehicles/${v.slug}`}
                          className="flex-1 text-center text-xs font-medium py-2 rounded-lg bg-zinc-900 text-white hover:bg-zinc-800"
                        >
                          View Specs
                        </Link>
                        <button
                          onClick={() => toggleCompare(v.slug)}
                          className={`px-3 py-2 text-xs font-medium rounded-lg border transition ${
                            isSelected
                              ? "bg-emerald-50 border-emerald-600 text-emerald-700"
                              : "border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                          }`}
                        >
                          {isSelected ? "Added ✓" : "+ Compare"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Floating Compare Bar */}
      {compareSlugs.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-zinc-900 text-white px-5 py-3 rounded-full shadow-xl flex items-center gap-4">
          <span className="text-sm font-medium">
            {compareSlugs.length}/3 selected to compare
          </span>
          <Link
            href={`/compare?slugs=${compareSlugs.join(",")}`}
            className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold px-4 py-1.5 rounded-full"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" /> Compare Now
          </Link>
          <button
            onClick={() => setCompareSlugs([])}
            className="text-zinc-400 hover:text-white text-xs"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}