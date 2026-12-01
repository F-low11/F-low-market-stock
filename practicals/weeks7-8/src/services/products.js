const AppError = require('../errors');

const isLow = (product) => product.quantity < product.minQuantity;
const isAmount = (number) => Number.isSafeInteger(number) && number >= 0;

module.exports = function productService(repository) {
  return {
    list: (lowOnly) => lowOnly ? repository.list().filter(isLow) : repository.list(),
    get(id) {
      if (!Number.isSafeInteger(id) || id < 1) throw new AppError(400, 'Product ID must be a positive integer');
      const product = repository.get(id);
      if (!product) throw new AppError(404, 'Product not found');
      return product;
    },
    update(id, input) {
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new AppError(400, 'Send an object');
      const fields = Object.keys(input);
      if (!fields.length || fields.some((field) => field !== 'sellPrice' && field !== 'minQuantity')) {
        throw new AppError(400, 'Send sellPrice and/or minQuantity only');
      }
      for (const field of fields) {
        if (!isAmount(input[field])) throw new AppError(400, field + ' must be a non-negative whole number');
      }
      this.get(id);
      return repository.update(id, input);
    },
    create(input = {}) {
      for (const field of ['name', 'unit']) {
        if (typeof input[field] !== 'string' || !input[field].trim()) throw new AppError(400, field + ' is required');
      }
      for (const field of ['buyPrice', 'sellPrice', 'quantity', 'minQuantity']) {
        if (!isAmount(input[field])) throw new AppError(400, field + ' must be a non-negative whole number');
      }
      return repository.create({ ...input, name: input.name.trim(), unit: input.unit.trim() });
    },
  };
};
