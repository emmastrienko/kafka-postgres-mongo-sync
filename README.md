# Kafka Postgres to MongoDB Sync

This project demonstrates a simple event-driven data synchronization flow between PostgreSQL and MongoDB using Kafka.

## Overview

The application has two main components:

- Producer: listens for changes in PostgreSQL and sends them to a Kafka topic.
- Consumer: reads messages from Kafka and upserts them into MongoDB.

The goal is to keep a MongoDB collection in sync with product data stored in PostgreSQL.

## Architecture

```text
PostgreSQL --> Producer --> Kafka --> Consumer --> MongoDB
```

## Project Structure

```text
lab-2/
├── docker-compose.yml
├── package.json
├── tsconfig.json
├── .gitignore
├── README.md
├── producer/
│   ├── last_processed.json
│   └── src/
│       ├── db.ts
│       ├── index.ts
│       ├── kafka.ts
│       ├── types.ts
│       └── update-product.ts
└── consumer/
    └── src/
        ├── index.ts
        ├── kafka.ts
        ├── mongo.ts
        └── types.ts
```

## Technologies

- TypeScript
- PostgreSQL
- MongoDB
- Kafka
- Docker Compose
- KafkaJS
- MongoDB Node Driver
- Node.js

## Prerequisites

Make sure you have installed:

- Node.js
- npm
- Docker Desktop or Docker Engine

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the required services:

```bash
docker compose up -d
```

3. Check that all services are running:

```bash
docker compose ps
```

This will start:

- PostgreSQL on port 5433
- MongoDB on port 27017
- Kafka on port 9092

## Environment

The project uses environment variables loaded by dotenv. Make sure a `.env` file exists in the project root if needed for your local database configuration.

Example:

```env
DB_HOST=localhost
DB_PORT=5433
DB_NAME=lab2
DB_USER=postgres
DB_PASSWORD=postgres
```

## Running the app

Start the producer:

```bash
npm run producer
```

Start the consumer:

```bash
npm run consumer
```

Optional database bootstrap and update scripts:

```bash
npm run seed
npm run update
```

The `seed` script creates the PostgreSQL `"Products"` table if it does not exist and inserts sample products so the producer and update script can run immediately.

## Producer behavior

The producer:

- connects to Kafka
- loads a cursor from `producer/last_processed.json`
- queries PostgreSQL for rows newer than the last processed value
- sends each product as a JSON message to the `products` Kafka topic
- saves the latest processed cursor back to disk

## Consumer behavior

The consumer:

- connects to MongoDB
- subscribes to the `products` topic
- parses each Kafka message
- writes the product using `updateOne(..., { upsert: true })`
- ensures each product has a unique `id` index in MongoDB

## Notes

- The producer uses polling with a 5-second interval.
- KafkaJS logs use a concise, human-readable format; warning and error messages remain visible.
- Kafka messages are keyed by product ID.
- The MongoDB collection is created if it does not exist.
- `producer/last_processed.json` stores progress so the producer can continue from the last processed record.

## Useful commands

```bash
npm run build
npm run producer
npm run consumer
npm run update
docker compose down
```

## License

This project is for educational/lab use.
