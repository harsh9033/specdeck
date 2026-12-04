import mongoose, { Schema, Document, Model } from "mongoose";

export interface IComparisonStat extends Document {
  key: string;
  slugs: string[];
  label: string;
  count: number;
  lastViewedAt: Date;
}

const ComparisonStatSchema = new Schema<IComparisonStat>({
  key: { type: String, required: true, unique: true },
  slugs: { type: [String], required: true },
  label: { type: String, required: true },
  count: { type: Number, default: 1 },
  lastViewedAt: { type: Date, default: Date.now },
});

export const ComparisonStat: Model<IComparisonStat> =
  mongoose.models.ComparisonStat ||
  mongoose.model<IComparisonStat>("ComparisonStat", ComparisonStatSchema);
