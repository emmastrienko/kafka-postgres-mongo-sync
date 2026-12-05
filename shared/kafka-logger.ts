import { logLevel, type logCreator } from "kafkajs";

export const kafkaLogCreator: logCreator = () => (entry) => {
  const { timestamp, message, ...context } = entry.log;
  const details = Object.entries(context)
    .map(([key, value]) => {
      const formattedValue =
        typeof value === "string" ? value : JSON.stringify(value);
      return `${key}=${formattedValue}`;
    })
    .join(" ");
  const line = `${new Date(timestamp).toLocaleTimeString()} [Kafka ${entry.label}] ${message}${details ? ` (${details})` : ""}`;

  if (entry.level === logLevel.ERROR) {
    console.error(line);
  } else if (entry.level === logLevel.WARN) {
    console.warn(line);
  } else {
    console.log(line);
  }
};
