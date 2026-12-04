import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Vehicle } from "@/models/Vehicle";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);

    const q = searchParams.get("q")?.trim();
    const type = searchParams.get("type");
    const brand = searchParams.get("brand");
    const segment = searchParams.get("segment");
    const fuelType = searchParams.get("fuelType");
    const transmission = searchParams.get("transmission");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort") || "price_asc";

    const filter: Record<string, unknown> = { isPublished: true };

    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { brand: { $regex: q, $options: "i" } },
        { segment: { $regex: q, $options: "i" } },
      ];
    }
    if (type) filter.type = type;
    if (brand) filter.brand = brand;
    if (segment) filter.segment = segment;
    if (fuelType) filter.fuelType = fuelType;
    if (transmission) filter.transmission = transmission;
    if (maxPrice) filter.priceExShowroom = { $lte: Number(maxPrice) };

    const sortMap: Record<string, Record<string, 1 | -1>> = {
      price_asc: { priceExShowroom: 1 },
      price_desc: { priceExShowroom: -1 },
      power_desc: { "specs.powerBhp": -1 },
      mileage_desc: { "specs.mileageKmpl": -1 },
    };

    const vehicles = await Vehicle.find(filter)
      .sort(sortMap[sort] || sortMap.price_asc)
      .lean();

    return NextResponse.json({ vehicles });
  } catch (error) {
    console.error("GET /api/vehicles error:", error);
    return NextResponse.json({ error: "Failed to fetch vehicles" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    await connectDB();

    const slug =
      body.slug?.trim() ||
      body.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const created = await Vehicle.create({ ...body, slug });
    revalidatePath("/");
    revalidatePath("/compare");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ vehicle: created }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create vehicle";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}