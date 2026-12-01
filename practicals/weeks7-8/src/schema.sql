PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, unit TEXT NOT NULL,
  buy_price INTEGER NOT NULL CHECK (buy_price >= 0),
  sell_price INTEGER NOT NULL CHECK (sell_price >= 0),
  quantity INTEGER NOT NULL CHECK (quantity >= 0),
  min_quantity INTEGER NOT NULL CHECK (min_quantity >= 0)
);
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL UNIQUE,
  balance INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS sales (
  id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id),
  payment_method TEXT NOT NULL, total INTEGER NOT NULL, sale_day TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sale_items (
  sale_id INTEGER NOT NULL REFERENCES sales(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL, sell_price INTEGER NOT NULL, buy_price INTEGER NOT NULL,
  PRIMARY KEY (sale_id, product_id)
);
INSERT OR IGNORE INTO products VALUES (1, 'Sugar (1 kg)', 'kg', 750, 900, 5, 5);
