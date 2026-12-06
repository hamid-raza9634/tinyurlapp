
import mongoose from "mongoose";

const uri: string = process.env.MONGODB_URI || "";

if (!uri) {
  throw new Error("MONGODB_URI is missing from environment variables");
}

type Cache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalWithMongo = globalThis as typeof globalThis & {
  mongo?: Cache;
};

const cached = globalWithMongo.mongo ?? {
  conn: null,
  promise: null,
};

globalWithMongo.mongo = cached;

export async function db() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}
