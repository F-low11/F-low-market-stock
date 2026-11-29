const { openDatabase } = require("./src/db");

const db = openDatabase();

const result = db
  .prepare(
    `
    INSERT INTO products
    (name, description, buy_price, selling_price, quantity, min_quantity)
    VALUES (?, ?, ?, ?, ?, ?)
`,
  )
  .run("Test Product", "Sample product for testing", 1000, 1200, 20, 5);

console.log("Sample product created with ID:", result.lastInsertRowid);

db.close();
