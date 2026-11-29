
const express = require("express");
const { requireRole } = require("../middleware/auth");

function createProductRoutes(productController) {
  const router = express.Router();

  // Only owners can update product details
  router.patch(
    "/:id",
    requireRole("owner"),
    productController.updateProduct
  );

  return router;
}

module.exports = { createProductRoutes };
