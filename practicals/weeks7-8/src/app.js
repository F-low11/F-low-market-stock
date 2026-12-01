const express = require('express');
const auth = require('./middleware/auth');
const products = require('./repositories/products');
const productService = require('./services/products');
const productController = require('./controllers/products');
const productRoutes = require('./routes/products');
const sales = require('./repositories/sales');
const saleService = require('./services/sales');
const saleController = require('./controllers/sales');
const saleRoutes = require('./routes/sales');
const errorHandler = require('./errorHandler');

module.exports = function createApp(db) {
  const app = express();
  const { login, authenticate, requireRole } = auth();
  const productRepo = products(db);
  app.use(express.json());
  app.post('/api/auth/login', login);
  app.use('/api', authenticate);
  app.use('/api/products', productRoutes(productController(productService(productRepo)), requireRole));
  app.use('/api', saleRoutes(saleController(saleService(db, productRepo, sales(db))), requireRole));
  app.use(errorHandler);
  return app;
};
