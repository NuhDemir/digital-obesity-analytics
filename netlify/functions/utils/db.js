/**
 * Serverless için optimize edilmiş MongoDB bağlantı helper'ı
 * Bağlantıyı cache'leyerek cold start süresini azaltır
 */

import mongoose from "mongoose";

let cachedConnection = null;

export async function connectDB() {
  // Eğer zaten bağlantı varsa kullan
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  // Yeni bağlantı oluştur
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is not defined");
  }

  try {
    cachedConnection = await mongoose.connect(process.env.MONGODB_URI, {
      bufferCommands: false,
      maxPoolSize: 1, // Serverless için minimum pool
    });

    console.log("MongoDB connected successfully");
    return cachedConnection;
  } catch (error) {
    console.error("MongoDB connection error:", error);
    throw error;
  }
}

export default connectDB;
