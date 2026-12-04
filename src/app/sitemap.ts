import type { MetadataRoute } from "next";
import { connectDB } from "@/lib/db";
import { Vehicle } from "@/models/Vehicle";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  await connectDB();
  const vehicles = await Vehicle.find({ isPublished: true }).select("slug updatedAt").lean();

  const vehicleUrls = vehicles.map((v) => ({
    url: `${baseUrl}/vehicles/${v.slug}`,
    lastModified: v.updatedAt || new Date(),
  }));

  return [
    { url: baseUrl, lastModified: new Date() },
    { url: `${baseUrl}/compare`, lastModified: new Date() },
    ...vehicleUrls,
  ];
}