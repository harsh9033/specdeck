import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { connectDB } from "@/lib/db";
import { ComparisonStat } from "@/models/ComparisonStat";
import { Vehicle } from "@/models/Vehicle";
import CompareClient from "@/components/CompareClient";
import type { VehicleItem } from "@/components/DirectoryClient";

export const metadata = {
  title: "Compare Vehicles Side-by-Side | SpecDeck",
  description: "Compare ex-showroom price, power, torque, and mileage of up to 3 vehicles.",
};

type ComparePageProps = {
  searchParams: Promise<{ slugs?: string }>;
};

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const { slugs } = await searchParams;
  const initialSlugs = slugs ? slugs.split(",").map((s) => s.trim()).filter(Boolean) : [];

  await connectDB();
  const docs = await Vehicle.find({ isPublished: true }).sort({ name: 1 }).lean();
  const allVehicles: VehicleItem[] = docs.map((d) => ({
    ...d,
    _id: d._id.toString(),
  })) as VehicleItem[];

  const matchedVehicles = [...new Set(initialSlugs)]
    .map((slug) => allVehicles.find((vehicle) => vehicle.slug === slug))
    .filter((vehicle): vehicle is VehicleItem => vehicle !== undefined)
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));

  if (matchedVehicles.length === 2 || matchedVehicles.length === 3) {
    const sortedSlugs = matchedVehicles.map((vehicle) => vehicle.slug);
    const label = matchedVehicles.map((vehicle) => vehicle.name).join(" vs ");

    await ComparisonStat.findOneAndUpdate(
      { key: sortedSlugs.join(",") },
      {
        $inc: { count: 1 },
        $set: { slugs: sortedSlugs, label, lastViewedAt: new Date() },
      },
      { upsert: true }
    );
  }

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Spec<span className="text-emerald-600">Deck</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Directory
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Compare Vehicles</h1>
          <p className="text-zinc-600 mt-1 text-sm">
            Side-by-side spec comparison. Best values in each row are highlighted in green.
          </p>
        </div>

        <CompareClient allVehicles={allVehicles} initialSlugs={initialSlugs} />
      </div>
    </main>
  );
}