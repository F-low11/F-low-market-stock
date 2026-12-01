const { Router } = require('express');

module.exports = function productRoutes(controller, requireRole) {
  const router = Router();
  router.get('/', controller.list);
  router.get('/:id', controller.get);
  router.post('/', requireRole('owner'), controller.create);
  router.patch('/:id', requireRole('owner'), controller.update);
  return router;
};
