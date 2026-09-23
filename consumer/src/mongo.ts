import { Collection, MongoClient } from "mongodb";
import { Product } from "./types.js";
import dotenv from "dotenv";

dotenv.config();

const client = new MongoClient(
  process.env.MONGODB_URI ?? "mongodb://localhost:27017",
);

let collection: Collection<Product>;

export async function connectMongo(): Promise<void> {
  await client.connect();

  const db = client.db("DistributedDatabase");
  collection = db.collection<Product>("Products");

  await collection.createIndex({ id: 1 }, { unique: true });

  console.log("Connected to MongoDB.");
}

export function getProductsCollection(): Collection<Product> {
  if (!collection) {
    throw new Error("MongoDB collection is not initialized.");
  }

  return collection;
}

export async function closeMongo(): Promise<void> {
  await client.close();
}
