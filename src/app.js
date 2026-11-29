
const express = require("express");
const { login, authenticate } = require("./middleware/auth");

const { openDatabase } = require("./db");
const { createProductRepository } = require("./repositories/productRepository");
const { createProductService } = require("./services/productService");
const { createProductController } = require("./controllers/productController");
const { createProductRoutes } = require("./routes/productRoutes");
const { AppError } = require("./errors");

const app = express();

// Connect database and application layers FIRST
const db = openDatabase();

const productRepository = createProductRepository(db);
const productService = createProductService(productRepository);
const productController = createProductController(productService);

app.use(express.json());

// Login endpoint (must come before authentication)
app.post("/api/auth/login", (req, res) => {
    const { id, password } = req.body;

    if (!Number.isInteger(id) || !password) {
        return res.status(400).json({
            error: "A valid user ID and password are required"
        });
    }

    const result = login(db, id, password);

    if (!result) {
        return res.status(401).json({
            error: "Invalid user ID or password"
        });
    }

    res.json(result);
});

// Protect the remaining API routes
app.use("/api", authenticate(db));

// Product routes
app.use("/api/products", createProductRoutes(productController));

// Basic test route
app.get("/", (req, res) => {
    res.json({
        message: "MarketStock API is running successfully."
    });
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        error: "Route not found"
    });
});

// Central error handler
app.use((error, req, res, next) => {
    const statusCode = error instanceof AppError ? error.statusCode : 500;

    res.status(statusCode).json({
        error: error.message || "Internal server error"
    });
});

module.exports = app;
