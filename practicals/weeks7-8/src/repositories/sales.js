module.exports = function salesRepository(db) {
  return {
    findOrCreateCustomer({ name, phone }) {
      db.prepare('INSERT INTO customers (name, phone) VALUES (?, ?) ON CONFLICT(phone) DO NOTHING').run(name, phone);
      return db.prepare('SELECT id FROM customers WHERE phone = ?').get(phone).id;
    },
    addToBalance(id, amount) {
      db.prepare('UPDATE customers SET balance = balance + ? WHERE id = ?').run(amount, id);
    },
    insert(customerId, paymentMethod, total, day) {
      return Number(db.prepare('INSERT INTO sales (customer_id, payment_method, total, sale_day) VALUES (?, ?, ?, ?)')
        .run(customerId, paymentMethod, total, day).lastInsertRowid);
    },
    insertLine(id, product, quantity) {
      db.prepare('INSERT INTO sale_items VALUES (?, ?, ?, ?, ?)')
        .run(id, product.id, quantity, product.sellPrice, product.buyPrice);
    },
    daily(day) {
      return db.prepare(`SELECT COALESCE(SUM(i.quantity * i.sell_price), 0) AS revenue,
        COALESCE(SUM(i.quantity * i.sell_price), 0) AS profit
        FROM sale_items i JOIN sales s ON s.id = i.sale_id WHERE s.sale_day = ?`).get(day);
    },
    customer(phone) {
      return db.prepare('SELECT id, name, phone, balance FROM customers WHERE phone = ?').get(phone);
    },
  };
};
