import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is not set. Add it to .env.local.");
}

/**
 * Reuse a single MongoClient across hot reloads in development and across
 * serverless invocations in production.
 */
export function getMongoClient() {
  if (!globalThis.__rentgearMongoClient) {
    globalThis.__rentgearMongoClient = new MongoClient(uri, {
      maxPoolSize: 10,
    });
  }

  return globalThis.__rentgearMongoClient;
}

export function getDb() {
  return getMongoClient().db();
}
