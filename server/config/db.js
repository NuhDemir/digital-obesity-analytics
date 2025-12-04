import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // Mongoose 6+ için bu ayarlar varsayılan
    });

    console.log(`✓ MongoDB bağlantısı başarılı: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`✗ MongoDB bağlantı hatası: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
