import mongoose, { Schema, Document, Model } from "mongoose";

export interface IVehicle extends Document {
  name: string;
  slug: string;
  brand: string;
  type: "Car" | "Bike";
  segment: string;
  priceExShowroom: number; // in INR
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
  updatedAt?: Date;
}

const VehicleSchema = new Schema<IVehicle>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: String, required: true, trim: true },
    type: { type: String, enum: ["Car", "Bike"], required: true },
    segment: { type: String, required: true },
    priceExShowroom: { type: Number, required: true },
    fuelType: { type: String, enum: ["Petrol", "Diesel", "Electric", "Hybrid"], required: true },
    transmission: { type: String, required: true },
    specs: {
      engineCC: { type: Number, required: true },
      powerBhp: { type: Number, required: true },
      torqueNm: { type: Number, required: true },
      mileageKmpl: { type: Number, required: true },
      kerbWeightKg: { type: Number, required: true },
    },
    imageUrl: { type: String, required: true },
    summary: { type: String, required: true },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Vehicle: Model<IVehicle> =
  mongoose.models.Vehicle || mongoose.model<IVehicle>("Vehicle", VehicleSchema);