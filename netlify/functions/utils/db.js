/**
 * CRITICAL: Serverless Singleton DB Connection Pattern
 *
 * PRODUCTION FIX: Prevents "Connection Storm" ETIMEOUT errors
 * - Reuses existing connection (cachedDb) if readyState === 1
 * - Fails fast with serverSelectionTimeoutMS: 5000
 * - bufferCommands: false to avoid hanging on timeouts
 *
 * WARNING: Do NOT call mongoose.connect() multiple times!
 */

import mongoose from "mongoose";

// GLOBAL SINGLETON - Persists across warm Lambda invocations
let cachedDb = null;
let connectionPromise = null;

/**
 * Singleton MongoDB Connection
 * @returns {Promise<mongoose.Connection>} Cached or new DB connection
 */
export async function connectDB() {
  // FAST PATH: Reuse existing connection
  if (cachedDb && mongoose.connection.readyState === 1) {
    console.log("[DB] ✓ Reusing warm connection (readyState=1)");
    return cachedDb;
  }

  // RACE CONDITION GUARD: Multiple requests during cold start
  if (connectionPromise) {
    console.log("[DB] ⏳ Waiting for pending connection...");
    return connectionPromise;
  }

  // VALIDATION: Environment check
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is not defined");
  }

  try {
    console.log("[DB] 🔌 Establishing new connection (cold start)...");

    // CRITICAL SETTINGS for Serverless:
    connectionPromise = mongoose.connect(process.env.MONGODB_URI, {
      dbName: "digital_obesity",
      bufferCommands: false, // FAIL FAST - Don't buffer on timeout
      serverSelectionTimeoutMS: 5000, // 5s timeout instead of default 30s
      socketTimeoutMS: 10000, // 10s socket timeout
      maxPoolSize: 5, // Small pool for serverless
      minPoolSize: 1,
      maxIdleTimeMS: 60000, // Close idle connections after 1min
    });

    cachedDb = await connectionPromise;
    connectionPromise = null;

    console.log("[DB] ✓ Connected to:", mongoose.connection.name);
    console.log("[DB] Connection readyState:", mongoose.connection.readyState);

    return cachedDb;
  } catch (error) {
    connectionPromise = null; // Reset on failure
    console.error("[DB] ✗ Connection FAILED:", error.message);
    throw error;
  }
}

export default connectDB;
