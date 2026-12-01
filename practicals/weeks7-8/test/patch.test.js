const test = require('node:test');
const assert = require('node:assert/strict');
const open = require('../src/db');
const repository = require('../src/repositories/products');
const service = require('../src/services/products');

test('patch accepts one or both fields and preserves other product data', () => {
  const db = open(':memory:');
  try {
    const products = service(repository(db));
    assert.equal(products.update(1, { sellPrice: 950 }).minQuantity, 5);
    assert.equal(products.update(1, { minQuantity: 0 }).sellPrice, 950);
    const updated = products.update(1, { minQuantity: 3, sellPrice: 1000 });
    assert.equal(updated.minQuantity, 3);
    assert.equal(updated.sellPrice, 1000);
    assert.equal(updated.quantity, 5);
    assert.throws(() => products.update(1, { sellPrice: 'abc' }), { status: 400 });
    assert.throws(() => products.update(1, { quantity: 0 }), { status: 400 });
    assert.throws(() => products.update(999, { sellPrice: 1000 }), { status: 404 });
    assert.equal(products.get(1).sellPrice, 1000);
  } finally {
    db.close();
  }
});
