import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.test" }); // Load test env

export const connectTestDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "weather_test",
    });
    console.log("🧪 Connected to Test MongoDB");
  } catch (err) {
    console.error("❌ Test DB connection error:", err);
    process.exit(1);
  }
};

export const disconnectTestDB = async () => {
  await mongoose.connection.close();
  console.log("🧪 Disconnected Test MongoDB");
};