import mongoose from "mongoose";
import { logger } from "../utils/logger";

export const connectDB = async () => {
  try {
    const URI = process.env.MONGO_URI;
    if (!URI) {
      throw new Error("MONGODB_URI is not defined");
    }

    await mongoose.connect(URI, {});
    logger.info("Database connected successfully");
  } catch (error) {
    logger.error(`Error in Connecting to database`, error);
  }
};
