const express = require("express");

function createProductRoutes(productController) {
  const router = express.Router();

  router.patch("/:id", productController.updateProduct);

  return router;
}

module.exports = { createProductRoutes };
