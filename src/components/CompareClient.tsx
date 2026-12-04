"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Plus } from "lucide-react";
import { formatINR } from "@/lib/format";
import type { VehicleItem } from "./DirectoryClient";

interface CompareClientProps {
  allVehicles: VehicleItem[];
  initialSlugs: string[];
}

export default function CompareClient({ allVehicles, initialSlugs }: CompareClientProps) {
  const router = useRouter();
  const [slugs, setSlugs] = useState<string[]>(initialSlugs.slice(0, 3));
  const [onlyDiffs, setOnlyDiffs] = useState(false);

  const selected = slugs
    .map((s) => allVehicles.find((v) => v.slug === s))
    .filter(Boolean) as VehicleItem[];

  const availableToAdd = allVehicles.filter((v) => !slugs.includes(v.slug));

  const syncSlugs = (next: string[]) => {
    setSlugs(next);
    router.replace(next.length ? `/compare?slugs=${next.join(",")}` : "/compare", { scroll: false });
  };

  const removeSlug = (slug: string) => syncSlugs(slugs.filter((s) => s !== slug));
  const addSlug = (slug: string) => {
    if (!slug || slugs.length >= 3) return;
    syncSlugs([...slugs, slug]);
  };

  // Compute winners when comparing 2+ vehicles
  const minPrice = selected.length > 1 ? Math.min(...selected.map((v) => v.priceExShowroom)) : null;
  const maxPower = selected.length > 1 ? Math.max(...selected.map((v) => v.specs.powerBhp)) : null;
  const maxTorque = selected.length > 1 ? Math.max(...selected.map((v) => v.specs.torqueNm)) : null;
  const maxMileage = selected.length > 1 ? Math.max(...selected.map((v) => v.specs.mileageKmpl)) : null;

  const rows = [
    {
      label: "Ex-Showroom Price",
      getValue: (v: VehicleItem) => formatINR(v.priceExShowroom),
      isWinner: (v: VehicleItem) => minPrice !== null && v.priceExShowroom === minPrice,
    },
    {
      label: "Segment",
      getValue: (v: VehicleItem) => `${v.type} • ${v.segment}`,
      isWinner: () => false,
    },
    {
      label: "Fuel Type",
      getValue: (v: VehicleItem) => v.fuelType,
      isWinner: () => false,
    },
    {
      label: "Transmission",
      getValue: (v: VehicleItem) => v.transmission,
      isWinner: () => false,
    },
    {
      label: "Engine Displacement",
      getValue: (v: VehicleItem) => (v.fuelType === "Electric" ? "Electric" : `${v.specs.engineCC} cc`),
      isWinner: () => false,
    },
    {
      label: "Max Power",
      getValue: (v: VehicleItem) => `${v.specs.powerBhp} bhp`,
      isWinner: (v: VehicleItem) => maxPower !== null && v.specs.powerBhp === maxPower,
    },
    {
      label: "Max Torque",
      getValue: (v: VehicleItem) => `${v.specs.torqueNm} Nm`,
      isWinner: (v: VehicleItem) => maxTorque !== null && v.specs.torqueNm === maxTorque,
    },
    {
      label: "Mileage / Range",
      getValue: (v: VehicleItem) =>
        `${v.specs.mileageKmpl} ${v.fuelType === "Electric" ? "km/charge" : "km/l"}`,
      isWinner: (v: VehicleItem) => maxMileage !== null && v.specs.mileageKmpl === maxMileage,
    },
    {
      label: "Kerb Weight",
      getValue: (v: VehicleItem) => `${v.specs.kerbWeightKg} kg`,
      isWinner: () => false,
    },
  ];

  const visibleRows = onlyDiffs
    ? rows.filter((row) => new Set(selected.map((v) => row.getValue(v))).size > 1)
    : rows;

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-zinc-200 rounded-xl p-4">
        <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={onlyDiffs}
            onChange={(e) => setOnlyDiffs(e.target.checked)}
            className="w-4 h-4 rounded accent-zinc-900"
          />
          Show only differences
        </label>

        {slugs.length < 3 && (
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-zinc-500" />
            <select
              value=""
              onChange={(e) => addSlug(e.target.value)}
              className="text-sm border border-zinc-200 rounded-lg px-3 py-1.5 bg-white"
            >
              <option value="">Add a vehicle ({slugs.length}/3)...</option>
              {availableToAdd.map((v) => (
                <option key={v.slug} value={v.slug}>
                  {v.name} ({formatINR(v.priceExShowroom)})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {selected.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center space-y-3">
          <p className="text-zinc-600 text-sm">
            No vehicles selected yet. Pick one from the dropdown above or head back to the directory.
          </p>
          <Link
            href="/"
            className="inline-block px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm font-medium"
          >
            Browse Directory
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-zinc-200 rounded-2xl overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead className="sticky top-0 bg-white z-10 border-b border-zinc-200">
              <tr>
                <th className="p-4 w-48 text-xs uppercase tracking-wider text-zinc-500 font-semibold">
                  Specification
                </th>
                {selected.map((v) => (
                  <th key={v.slug} className="p-4 align-top">
                    <div className="relative">
                      <button
                        onClick={() => removeSlug(v.slug)}
                        title="Remove"
                        className="absolute -top-1 -right-1 p-1 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <img
                        src={v.imageUrl}
                        alt={v.name}
                        className="w-full h-28 object-cover rounded-lg mb-2 bg-zinc-100"
                      />
                      <p className="text-xs text-zinc-500 font-normal">{v.brand}</p>
                      <Link
                        href={`/vehicles/${v.slug}`}
                        className="text-sm font-bold text-zinc-900 hover:underline"
                      >
                        {v.name}
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm">
              {visibleRows.map((row) => (
                <tr key={row.label} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/60">
                  <td className="p-4 font-medium text-zinc-500">{row.label}</td>
                  {selected.map((v) => {
                    const winner = row.isWinner(v);
                    return (
                      <td key={v.slug} className="p-4 font-semibold text-zinc-900">
                        <span
                          className={
                            winner
                              ? "inline-block px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800"
                              : ""
                          }
                        >
                          {row.getValue(v)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}