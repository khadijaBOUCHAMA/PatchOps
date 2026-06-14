import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDatabase = async () => {
  mongoose.set("strictQuery", true);

  let connection;

  try {
    connection = await mongoose.connect(env.MONGODB_URI, {
      autoIndex: env.NODE_ENV !== "production",
      serverSelectionTimeoutMS: 15000
    });
  } catch (error) {
    if (error.name === "MongooseServerSelectionError") {
      console.error(
        "MongoDB Atlas unreachable. Verifie Network Access dans Atlas: ajoute ton IP actuelle ou 0.0.0.0/0 pour le developpement."
      );
    }

    throw error;
  }

  console.log(`MongoDB connected: ${connection.connection.host}`);
};
