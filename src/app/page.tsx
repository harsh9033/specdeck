import Link from "next/link";
import { Suspense } from "react";
import { connectDB } from "@/lib/db";
import { ComparisonStat } from "@/models/ComparisonStat";
import { Vehicle } from "@/models/Vehicle";
import DirectoryClient, { VehicleItem } from "@/components/DirectoryClient";
import ThemeToggle from "@/components/ThemeToggle";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await connectDB();
  const [docs, comparisonDocs] = await Promise.all([
    Vehicle.find({ isPublished: true }).sort({ priceExShowroom: 1 }).lean(),
    ComparisonStat.find({})
      .sort({ count: -1, lastViewedAt: -1 })
      .limit(3)
      .lean(),
  ]);

  const vehicles: VehicleItem[] = docs.map((d) => ({
    ...d,
    _id: d._id.toString(),
  })) as VehicleItem[];
  const vehiclesBySlug = new Map(vehicles.map((vehicle) => [vehicle.slug, vehicle] as const));
  const seenKeys = new Set<string>();
  const popularComparisons: { label: string; slugs: string }[] = [];

  for (const comparison of comparisonDocs) {
    const slugs = comparison.slugs;
    if (
      slugs.length < 2 ||
      slugs.length > 3 ||
      new Set(slugs).size !== slugs.length ||
      slugs.some((slug) => !vehiclesBySlug.has(slug))
    ) {
      continue;
    }

    const sortedSlugs = [...slugs].sort();
    const key = sortedSlugs.join(",");
    if (seenKeys.has(key)) continue;

    seenKeys.add(key);
    popularComparisons.push({ label: comparison.label, slugs: key });
  }

  for (let i = 0; i < vehicles.length && popularComparisons.length < 3; i++) {
    for (let j = i + 1; j < vehicles.length && popularComparisons.length < 3; j++) {
      const sortedSlugs = [vehicles[i].slug, vehicles[j].slug].sort();
      const key = sortedSlugs.join(",");
      if (seenKeys.has(key)) continue;

      const names = sortedSlugs.flatMap((slug) => {
        const vehicle = vehiclesBySlug.get(slug);
        return vehicle ? [vehicle.name] : [];
      });
      if (names.length !== sortedSlugs.length) continue;

      seenKeys.add(key);
      popularComparisons.push({ label: names.join(" vs "), slugs: key });
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-900">
      {/* Top Navbar */}
      <header className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Spec<span className="text-emerald-600">Deck</span>
          </Link>
          <nav className="flex items-center gap-3 text-sm font-medium">
            <ThemeToggle />
            <Link href="/compare" className="text-zinc-600 hover:text-zinc-900">
              Compare
            </Link>
            <Link
              href="/admin"
              className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white hover:bg-zinc-800"
            >
              Admin CMS
            </Link>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Automobile Spec Directory</h1>
          <p className="text-zinc-600 mt-1 text-sm">
            Search, filter, and compare real-world specs of cars and motorcycles in India.
          </p>
        </div>

        {/* Popular Comparisons Strip */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-zinc-500">Popular Comparisons:</span>
          {popularComparisons.map((c) => (
            <Link
              key={c.slugs}
              href={`/compare?slugs=${c.slugs}`}
              className="px-3 py-1.5 rounded-lg bg-white border border-zinc-200 hover:border-zinc-400 text-zinc-700 font-medium"
            >
              {c.label} →
            </Link>
          ))}
        </div>

        <Suspense fallback={<div className="text-sm text-zinc-500">Loading directory...</div>}>
          <DirectoryClient vehicles={vehicles} />
        </Suspense>
      </div>
    </main>
  );
}