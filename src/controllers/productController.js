function createProductController(productService) {
  function updateProduct(req, res, next) {
    try {
      const id = Number(req.params.id);

      const updatedProduct = productService.updateProduct(id, req.body);

      res.status(200).json({
        message: "Product updated successfully",
        data: updatedProduct,
      });
    } catch (error) {
      next(error);
    }
  }

  return { updateProduct };
}

module.exports = { createProductController };
