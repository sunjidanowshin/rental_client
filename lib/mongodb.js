import { MongoClient } from "mongodb";

const uri = (process.env.MONGODB_URI || "").trim();
const dbName = (process.env.MONGODB_DB || "rental_db").trim();

if (!uri) {
  throw new Error(
    "MONGODB_URI is not set. Add the shared MongoDB connection string to the environment.",
  );
}

if (!dbName) {
  throw new Error("MONGODB_DB must not be empty.");
}

const isLoopback = /(^|[/@:])(localhost|127\.0\.0\.1)(:|\/|$)/i.test(uri);

if (process.env.VERCEL && isLoopback) {
  console.error(
    "[rentgear] MONGODB_URI points to localhost in a Vercel deployment. " +
      "BetterAuth sign-in and JWKS will fail until it points to the shared Atlas database.",
  );
}

const globalForMongo = globalThis;

if (!globalForMongo.__rentgearMongo) {
  globalForMongo.__rentgearMongo = {
    client: null,
    connectionPromise: null,
  };
}

const cache = globalForMongo.__rentgearMongo;

function createClient() {
  return new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
  });
}

/**
 * One MongoClient per server process. The same client is reused across Next.js
 * hot reloads locally and across warm serverless invocations on Vercel.
 */
export function getMongoClient() {
  if (!cache.client) {
    cache.client = createClient();
  }

  return cache.client;
}

/**
 * Connect once and cache the promise so concurrent cold-start requests share a
 * single connection attempt. A failed attempt is cleared so the next request
 * can retry instead of reusing a rejected promise.
 */
export async function connectMongo() {
  if (!cache.connectionPromise) {
    const client = getMongoClient();

    cache.connectionPromise = client.connect().catch((error) => {
      cache.connectionPromise = null;

      // A failed connection leaves the driver's topology closed. Drop the
      // reference so the next request creates a fresh client. Do not call
      // client.close(): another in-flight request may still be using it.
      if (cache.client === client) {
        cache.client = null;
      }

      throw error;
    });
  }

  return cache.connectionPromise;
}

/**
 * Always select the database explicitly. If MONGODB_URI is missing the
 * database name, the driver would otherwise fall back to `test`.
 */
export function getDb() {
  return getMongoClient().db(dbName);
}
