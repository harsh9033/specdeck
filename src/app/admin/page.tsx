import Link from "next/link";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Vehicle } from "@/models/Vehicle";
import { getAdminSession } from "@/lib/auth";
import AdminClient, { AdminVehicle } from "@/components/AdminClient";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) redirect("/login");

  await connectDB();
  const docs = await Vehicle.find({}).sort({ createdAt: -1 }).lean();

  const vehicles: AdminVehicle[] = docs.map((d) => ({
    ...d,
    _id: d._id.toString(),
  })) as AdminVehicle[];

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-900">
      <header className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">
            Spec<span className="text-emerald-600">Deck</span>
          </Link>
          <Link href="/" className="text-sm text-zinc-600 hover:text-zinc-900">
            View Public Directory →
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <AdminClient initialVehicles={vehicles} />
      </div>
    </main>
  );
}