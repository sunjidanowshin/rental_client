import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is not set. Add it to .env.local.");
}

const globalForMongo = globalThis;

/**
 * Create the MongoClient once per server process and cache it on globalThis.
 * This survives Next.js hot reloads in development and serverless invocations
 * in production. The client is intentionally never closed: closing it leaves a
 * cached topology that later requests cannot reuse.
 */
export function getMongoClient() {
  if (!globalForMongo.__rentgearMongoClient) {
    globalForMongo.__rentgearMongoClient = new MongoClient(uri, {
      maxPoolSize: 10,
    });
  }

  return globalForMongo.__rentgearMongoClient;
}

export function getDb() {
  return getMongoClient().db();
}
