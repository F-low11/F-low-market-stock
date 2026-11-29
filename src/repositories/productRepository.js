function createProductRepository(db) {
  function findById(id) {
    return db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  }

  function update(id, fields) {
    const updates = [];
    const values = [];

    if (fields.sellPrice !== undefined) {
      updates.push("selling_price = ?");
      values.push(fields.sellPrice);
    }

    if (fields.minQuantity !== undefined) {
      updates.push("min_quantity = ?");
      values.push(fields.minQuantity);
    }

    if (updates.length === 0) {
      return findById(id);
    }

    values.push(id);

    db.prepare(`UPDATE products SET ${updates.join(", ")} WHERE id = ?`).run(
      ...values,
    );

    return findById(id);
  }

  return { findById, update };
}

module.exports = { createProductRepository };
