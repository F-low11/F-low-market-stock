const AppError = require('../errors');
const paymentMethods = ['cash', 'mtn_momo', 'orange_money', 'credit'];
const localDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Douala', year: 'numeric', month: '2-digit', day: '2-digit' });
const today = () => localDate.format(new Date());

module.exports = function saleService(db, products, sales) {
  return {
    record({ items, paymentMethod, customer } = {}) {
      if (!Array.isArray(items) || !items.length) throw new AppError(400, 'A sale needs at least one item');
      if (!paymentMethods.includes(paymentMethod)) throw new AppError(400, 'Invalid payment method');
      if (paymentMethod === 'credit' && (
        typeof customer?.name !== 'string' || !customer.name.trim() ||
        typeof customer?.phone !== 'string' || !customer.phone.trim()
      )) throw new AppError(400, 'Credit sales need the customer name and phone');
      const quantities = new Map();
      for (const item of items) {
        if (!Number.isSafeInteger(item?.productId) || item.productId < 1 ||
            !Number.isSafeInteger(item.quantity) || item.quantity < 1) {
          throw new AppError(400, 'Each sale line needs a positive whole product ID and quantity');
        }
        quantities.set(item.productId, (quantities.get(item.productId) || 0) + item.quantity);
      }

      db.exec('BEGIN IMMEDIATE');
      try {
        let total = 0;
        const lines = [];
        for (const [id, quantity] of quantities) {
          const product = products.get(id);
          if (!product) throw new AppError(404, 'Product ' + id + ' not found');
          if (quantity > product.quantity) throw new AppError(409, 'Only ' + product.quantity + ' in stock for ' + product.name);
          total += product.sellPrice * quantity;
          if (!Number.isSafeInteger(total)) throw new AppError(400, 'Sale total is too large');
          lines.push({ product, quantity });
        }
        let customerId = null;
        if (paymentMethod === 'credit') {
          customerId = sales.findOrCreateCustomer({ name: customer.name.trim(), phone: customer.phone.trim() });
        }
        const id = sales.insert(customerId, paymentMethod, total, today());
        for (const { product, quantity } of lines) {
          sales.insertLine(id, product, quantity);
          products.changeStock(product.id, -quantity);
        }
        db.exec('COMMIT');
        return { id, total, customerId };
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    daily(day = today()) {
      const date = typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(day) : null;
      if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day) {
        throw new AppError(400, 'Use a valid date in YYYY-MM-DD format');
      }
      return { day, ...sales.daily(day) };
    },
    customer(phone) {
      const customer = sales.customer(phone);
      if (!customer) throw new AppError(404, 'Customer not found');
      return customer;
    },
  };
};
