const columns = 'id, name, unit, buy_price AS buyPrice, sell_price AS sellPrice, quantity, min_quantity AS minQuantity';

module.exports = function products(db) {
  return {
    get: (id) => db.prepare('SELECT ' + columns + ' FROM products WHERE id = ?').get(id),
    list: () => db.prepare('SELECT ' + columns + ' FROM products ORDER BY id').all(),
    create(product) {
      const { lastInsertRowid } = db.prepare(
        'INSERT INTO products (name, unit, buy_price, sell_price, quantity, min_quantity) VALUES (?, ?, ?, ?, ?, ?)',
      ).run(product.name, product.unit, product.buyPrice, product.sellPrice, product.quantity, product.minQuantity);
      return this.get(lastInsertRowid);
    },
    update(id, { sellPrice, minQuantity }) {
      db.prepare('UPDATE products SET sell_price = COALESCE(?, sell_price), min_quantity = COALESCE(?, min_quantity) WHERE id = ?')
        .run(sellPrice ?? null, minQuantity ?? null, id);
      return this.get(id);
    },
    changeStock(id, amount) {
      db.prepare('UPDATE products SET quantity = quantity + ? WHERE id = ?').run(amount, id);
    },
  };
};
