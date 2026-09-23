import { Kafka } from "kafkajs";

const kafka = new Kafka({
  clientId: "my-app",
  brokers: ["localhost:9092"],
});

export const consumer = kafka.consumer({ groupId: "products-consumer-group-v2" });
