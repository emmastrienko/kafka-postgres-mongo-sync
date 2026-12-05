import { Kafka, logLevel, Partitioners } from "kafkajs";
import { kafkaLogCreator } from "../../shared/kafka-logger.js";

const kafka = new Kafka({
  clientId: "my-app",
  brokers: ["localhost:9092"],
  logLevel: logLevel.INFO,
  logCreator: kafkaLogCreator,
});

export const producer = kafka.producer({
  createPartitioner: Partitioners.LegacyPartitioner,
});