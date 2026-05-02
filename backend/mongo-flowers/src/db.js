import mongoose from "mongoose";

let connected = false;

export async function connectDb() {
  if (connected) return;
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.FLOWERS_DB_NAME || "flower_catalog";
  if (!uri) {
    throw new Error("MONGODB_URI is required");
  }
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, { dbName });
  connected = true;
}
