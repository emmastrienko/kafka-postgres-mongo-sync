import { consumer } from "./kafka.js";
import {
  closeMongo,
  connectMongo,
  getProductsCollection,
} from "./mongo.js";
import { Product } from "./types.js";

async function main(): Promise<void> {
  console.log("Starting Consumer...");

  await connectMongo();

  await consumer.connect();

  console.log("Connected to Kafka.");

  await consumer.subscribe({
    topic: "products",
    fromBeginning: true,
  });

  console.log("Consumer is waiting for messages...");

  await consumer.run({
    eachMessage: async ({ message }) => {
      if (!message.value) {
        return;
      }

      const product = JSON.parse(
        message.value.toString()
      ) as Product;

      const collection = getProductsCollection();

      const result = await collection.updateOne(
        { id: product.id },
        {
          $set: product,
        },
        {
          upsert: true,
        }
      );

      if (result.upsertedCount > 0) {
        console.log(
          `Inserted product ${product.id}: ${product.name}`
        );
      } else {
        console.log(
          `Updated product ${product.id}: ${product.name}`
        );
      }
    },
  });
}

async function shutdown(): Promise<void> {
  console.log("\nStopping Consumer...");

  await consumer.disconnect();
  await closeMongo();

  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

main().catch(async (error) => {
  console.error("Consumer failed:", error);

  await consumer.disconnect();
  await closeMongo();

  process.exit(1);
});