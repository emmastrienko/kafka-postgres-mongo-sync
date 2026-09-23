import { readFile, writeFile } from "fs/promises";
import path from "path";

import { pool } from "./db.js";
import { producer } from "./kafka.js";
import { Product } from "./types.js";

interface Cursor {
  updatedAt: string;
  id: number;
}

const TOPIC = "products";
const INTERVAL = 5000;

const cursorPath = path.join(
  process.cwd(),
  "producer",
  "last_processed.json"
);

async function loadCursor(): Promise<Cursor> {
  try {
    const data = await readFile(cursorPath, "utf-8");
    return JSON.parse(data) as Cursor;
  } catch {
    return {
      updatedAt: "1970-01-01T00:00:00.000000Z",
      id: 0,
    };
  }
}

async function saveCursor(cursor: Cursor): Promise<void> {
  await writeFile(
    cursorPath,
    JSON.stringify(cursor, null, 2),
    "utf-8"
  );
}

async function syncProducts(): Promise<void> {
  const cursor = await loadCursor();

  const result = await pool.query<Product>(
    `
    SELECT
      "Id" AS id,
      "Name" AS name,
      "Price" AS price,
      to_char(
        "UpdatedAt",
        'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'
      ) AS "updatedAt"
    FROM "Products"
    WHERE
      "UpdatedAt" > $1::timestamptz
      OR (
        "UpdatedAt" = $1::timestamptz
        AND "Id" > $2
      )
    ORDER BY "UpdatedAt" ASC, "Id" ASC;
    `,
    [cursor.updatedAt, cursor.id]
  );

  if (result.rows.length === 0) {
    return;
  }

  console.log(
    `Found ${result.rows.length} new/changed product(s).`
  );

  for (const row of result.rows) {
    const product: Product = {
      id: Number(row.id),
      name: row.name,
      price: Number(row.price),
      updatedAt: row.updatedAt,
    };

    await producer.send({
      topic: TOPIC,
      messages: [
        {
          key: String(product.id),
          value: JSON.stringify(product),
        },
      ],
    });

    console.log(
      `Sent product ${product.id}: ${product.name} - ${product.price}`
    );

    await saveCursor({
      updatedAt: product.updatedAt,
      id: product.id,
    });
  }

  console.log("Synchronization completed.");
}

async function main(): Promise<void> {
  console.log("Starting Producer...");

  await producer.connect();

  console.log("Connected to Kafka.");

  await syncProducts();

  setInterval(async () => {
    try {
      await syncProducts();
    } catch (error) {
      console.error("Synchronization error:", error);
    }
  }, INTERVAL);
}

async function shutdown(): Promise<void> {
  console.log("\nStopping Producer...");

  await producer.disconnect();
  await pool.end();

  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

main().catch(async (error) => {
  console.error("Producer failed:", error);

  await producer.disconnect();
  await pool.end();

  process.exit(1);
});