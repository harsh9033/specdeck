import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { User } from "../models/User";

async function seedAdmin() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Please define MONGODB_URI in .env.local");
  }

  await mongoose.connect(uri);

  try {
    const email = "admin@specdeck.in";
    const passwordHash = await bcrypt.hash("admin123", 10);

    await User.findOneAndUpdate(
      { email },
      { $set: { email, role: "admin", passwordHash } },
      { upsert: true }
    );

    console.log(`Seeded admin user: ${email}`);
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
