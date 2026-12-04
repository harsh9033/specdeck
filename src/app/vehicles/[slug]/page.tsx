import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRightLeft } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Vehicle } from "@/models/Vehicle";
import { formatINR } from "@/lib/format";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  await connectDB();
  const vehicle = await Vehicle.findOne({ slug, isPublished: true }).lean();

  if (!vehicle) {
    return { title: "Vehicle Not Found | SpecDeck" };
  }

  return {
    title: `${vehicle.name} Price, Specs & Mileage | SpecDeck`,
    description: `${vehicle.name} (${formatINR(vehicle.priceExShowroom)} ex-showroom) — ${vehicle.specs.powerBhp} bhp, ${vehicle.specs.torqueNm} Nm, ${vehicle.transmission} ${vehicle.fuelType}. ${vehicle.summary}`,
  };
}

export default async function VehicleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  await connectDB();

  const vehicle = await Vehicle.findOne({ slug, isPublished: true }).lean();
  if (!vehicle) notFound();

  // Fetch up to 3 other vehicles of the same type for quick-compare links
  const rivals = await Vehicle.find({
    type: vehicle.type,
    slug: { $ne: vehicle.slug },
    isPublished: true,
  })
    .limit(3)
    .lean();

  const isEV = vehicle.fuelType === "Electric";

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="bg-white border-b border-zinc-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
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

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Hero Card */}
        <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-2">
          <div className="h-64 md:h-auto bg-zinc-100">
            <img
              src={vehicle.imageUrl}
              alt={vehicle.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium">
                <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                  {vehicle.brand}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                  {vehicle.segment}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                  {vehicle.type}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold mt-3">{vehicle.name}</h1>
              <p className="text-2xl font-bold text-emerald-700 mt-2">
                {formatINR(vehicle.priceExShowroom)}
                <span className="text-xs font-normal text-zinc-500 ml-1.5">Ex-showroom</span>
              </p>
              <p className="text-sm text-zinc-600 mt-3 leading-relaxed">{vehicle.summary}</p>
            </div>

            <div className="pt-4 border-t border-zinc-100 flex flex-wrap gap-3">
              <Link
                href={`/compare?slugs=${vehicle.slug}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800"
              >
                <ArrowRightLeft className="w-4 h-4" /> Compare this {vehicle.type}
              </Link>
            </div>
          </div>
        </div>

        {/* Full Specifications Table */}
        <section className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold mb-4">Technical Specifications</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
            <div className="flex justify-between py-2.5 border-b border-zinc-100">
              <span className="text-zinc-500">Fuel Type</span>
              <span className="font-semibold">{vehicle.fuelType}</span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-zinc-100">
              <span className="text-zinc-500">Transmission</span>
              <span className="font-semibold">{vehicle.transmission}</span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-zinc-100">
              <span className="text-zinc-500">Engine Displacement</span>
              <span className="font-semibold">
                {isEV ? "Electric Motor" : `${vehicle.specs.engineCC} cc`}
              </span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-zinc-100">
              <span className="text-zinc-500">Max Power</span>
              <span className="font-semibold">{vehicle.specs.powerBhp} bhp</span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-zinc-100">
              <span className="text-zinc-500">Max Torque</span>
              <span className="font-semibold">{vehicle.specs.torqueNm} Nm</span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-zinc-100">
              <span className="text-zinc-500">{isEV ? "Claimed Range" : "Claimed Mileage"}</span>
              <span className="font-semibold">
                {vehicle.specs.mileageKmpl} {isEV ? "km/charge" : "km/l"}
              </span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-zinc-100">
              <span className="text-zinc-500">Kerb Weight</span>
              <span className="font-semibold">{vehicle.specs.kerbWeightKg} kg</span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-zinc-100">
              <span className="text-zinc-500">Power-to-Weight</span>
              <span className="font-semibold">
                {((vehicle.specs.powerBhp / vehicle.specs.kerbWeightKg) * 1000).toFixed(1)} bhp/tonne
              </span>
            </div>
          </div>
        </section>

        {/* Quick Compare with Rivals */}
        {rivals.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-bold">Compare {vehicle.name} with Rivals</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {rivals.map((rival) => (
                <Link
                  key={rival._id.toString()}
                  href={`/compare?slugs=${vehicle.slug},${rival.slug}`}
                  className="bg-white border border-zinc-200 rounded-xl p-4 hover:border-zinc-400 transition flex flex-col justify-between gap-2"
                >
                  <div>
                    <p className="text-xs text-zinc-500">vs {rival.brand}</p>
                    <p className="font-semibold text-sm mt-0.5">{rival.name}</p>
                    <p className="text-xs text-zinc-600 mt-1">
                      {formatINR(rival.priceExShowroom)} • {rival.specs.powerBhp} bhp
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700">
                    Compare Side-by-Side →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}