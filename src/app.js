const express = require("express");

const { openDatabase } = require("./db");
const { createProductRepository } = require("./repositories/productRepository");
const { createProductService } = require("./services/productService");
const { createProductController } = require("./controllers/productController");
const { createProductRoutes } = require("./routes/productRoutes");
const { AppError } = require("./errors");

const app = express();

app.use(express.json());

// Connect database and application layers
const db = openDatabase();

const productRepository = createProductRepository(db);
const productService = createProductService(productRepository);
const productController = createProductController(productService);

// Basic test route
app.get("/", (req, res) => {
  res.json({
    message: "MarketStock API is running successfully.",
  });
});

// Product routes
app.use("/api/products", createProductRoutes(productController));

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

// Central error handler
app.use((error, req, res, next) => {
  const statusCode = error instanceof AppError ? error.statusCode : 500;

  res.status(statusCode).json({
    error: error.message || "Internal server error",
  });
});

module.exports = app;
