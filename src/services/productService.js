const { AppError } = require("../errors");

function createProductService(productRepository) {
  function updateProduct(id, data) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid product ID", 400);
    }

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new AppError("Invalid request body", 400);
    }

    const allowedFields = ["sellPrice", "minQuantity"];
    const providedFields = Object.keys(data);

    if (
      providedFields.length === 0 ||
      providedFields.some((field) => !allowedFields.includes(field))
    ) {
      throw new AppError("Provide sellPrice or minQuantity", 400);
    }

    if (
      data.sellPrice !== undefined &&
      (typeof data.sellPrice !== "number" || data.sellPrice < 0)
    ) {
      throw new AppError("sellPrice must be a non-negative number", 400);
    }

    if (
      data.minQuantity !== undefined &&
      (!Number.isInteger(data.minQuantity) || data.minQuantity < 0)
    ) {
      throw new AppError("minQuantity must be a non-negative integer", 400);
    }

    const product = productRepository.findById(id);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    return productRepository.update(id, data);
  }

  return { updateProduct };
}

module.exports = { createProductService };
