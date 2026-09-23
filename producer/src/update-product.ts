import { pool } from "./db.js";

async function updateProduct(): Promise<void> {
  const productId = 4;
  const newPrice = 3500;

  const result = await pool.query(
    `
    UPDATE "Products"
    SET
      "Price" = $1,
      "UpdatedAt" = CURRENT_TIMESTAMP
    WHERE "Id" = $2
    RETURNING
      "Id",
      "Name",
      "Price",
      "UpdatedAt";
    `,
    [newPrice, productId]
  );

  if (result.rows.length === 0) {
    console.log(`Product ${productId} not found.`);
    return;
  }

  const product = result.rows[0];

  console.log("Product updated successfully:");
  console.log(`ID: ${product.Id}`);
  console.log(`Name: ${product.Name}`);
  console.log(`New price: ${product.Price}`);
  console.log(`UpdatedAt: ${product.UpdatedAt}`);
}

updateProduct()
  .catch((error) => {
    console.error("Update failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
  });