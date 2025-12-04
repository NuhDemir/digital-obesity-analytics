/**
 * Serverless için optimize edilmiş MongoDB bağlantı helper'ı
 * Bağlantıyı cache'leyerek cold start süresini azaltır
 */

import mongoose from "mongoose";

let cachedConnection = null;
let connectionPromise = null;

export async function connectDB() {
  // Eğer zaten bağlı ise mevcut bağlantıyı döndür
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  // Bağlantı devam ediyorsa bekle
  if (connectionPromise) {
    return connectionPromise;
  }

  // Yeni bağlantı oluştur
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is not defined");
  }

  try {
    // Promise'i kaydet ki parallel istekler beklesin
    connectionPromise = mongoose.connect(process.env.MONGODB_URI, {
      bufferCommands: true, // Bağlantı hazır olana kadar komutları buffer'la
      maxPoolSize: 5, // Serverless için uygun pool
    });

    cachedConnection = await connectionPromise;
    connectionPromise = null;

    console.log("MongoDB connected successfully to:", mongoose.connection.name);
    return cachedConnection;
  } catch (error) {
    connectionPromise = null;
    console.error("MongoDB connection error:", error);
    throw error;
  }
}

export default connectDB;
