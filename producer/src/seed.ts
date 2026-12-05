import dotenv from "dotenv";
import { pool } from "./db.js";

dotenv.config();

const seedProducts = [
  {
    id: 1,
    name: "Laptop Pro 14",
    price: 2499.99,
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 2,
    name: "Mechanical Keyboard",
    price: 149.5,
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: 3,
    name: "4K Monitor",
    price: 899.0,
    updatedAt: "2026-01-03T00:00:00.000Z",
  },
  {
    id: 4,
    name: "Wireless Mouse",
    price: 79.99,
    updatedAt: "2026-01-04T00:00:00.000Z",
  },
  {
    id: 5,
    name: "USB-C Dock",
    price: 199.0,
    updatedAt: "2026-01-05T00:00:00.000Z",
  },
];

async function ensureProductsTable(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS "Products" (
      "Id" SERIAL PRIMARY KEY,
      "Name" TEXT NOT NULL,
      "Price" NUMERIC(10, 2) NOT NULL,
      "UpdatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

async function seedProductsTable(): Promise<void> {
  for (const product of seedProducts) {
    await pool.query(
      `
      INSERT INTO "Products" ("Id", "Name", "Price", "UpdatedAt")
      VALUES ($1, $2, $3, $4)
      ON CONFLICT ("Id") DO UPDATE SET
        "Name" = EXCLUDED."Name",
        "Price" = EXCLUDED."Price",
        "UpdatedAt" = EXCLUDED."UpdatedAt";
      `,
      [product.id, product.name, product.price, product.updatedAt]
    );
  }

  console.log(`Seeded ${seedProducts.length} products into "Products".`);
}

async function main(): Promise<void> {
  console.log("Creating PostgreSQL schema and seeding products...");

  await ensureProductsTable();
  await seedProductsTable();
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
  });
