const { Router } = require('express');

module.exports = function saleRoutes(controller, requireRole) {
  const router = Router();
  router.post('/sales', controller.record);
  router.get('/reports/daily', requireRole('owner'), controller.daily);
  router.get('/customers/:phone', requireRole('owner'), controller.customer);
  return router;
};
