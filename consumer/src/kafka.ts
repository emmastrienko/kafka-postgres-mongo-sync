import { Kafka, logLevel } from "kafkajs";
import { kafkaLogCreator } from "../../shared/kafka-logger.js";

const kafka = new Kafka({
  clientId: "my-app",
  brokers: ["localhost:9092"],
  logLevel: logLevel.INFO,
  logCreator: kafkaLogCreator,
});

export const consumer = kafka.consumer({ groupId: "products-consumer-group-v2" });
