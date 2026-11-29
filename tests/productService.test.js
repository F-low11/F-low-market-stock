
const { createProductService } = require("../src/services/productService");

describe("Product Service - updateProduct", () => {
    let productService;
    let productRepository;

    beforeEach(() => {
        productRepository = {
            findById: jest.fn(),
            update: jest.fn()
        };

        productService = createProductService(productRepository);
    });

    test("should update product selling price", () => {
        productRepository.findById.mockReturnValue({ id: 1 });
        productRepository.update.mockReturnValue({
            id: 1,
            sell_price: 1500
        });

        const result = productService.updateProduct(1, {
            sellPrice: 1500
        });

        expect(result.sell_price).toBe(1500);
        expect(productRepository.update).toHaveBeenCalledWith(1, {
            sellPrice: 1500
        });
    });

    test("should reject a negative selling price", () => {
        expect(() => {
            productService.updateProduct(1, {
                sellPrice: -500
            });
        }).toThrow("sellPrice must be a non-negative number");
    });

    test("should reject a negative minimum quantity", () => {
        expect(() => {
            productService.updateProduct(1, {
                minQuantity: -5
            });
        }).toThrow("minQuantity must be a non-negative integer");
    });

    test("should reject an invalid product ID", () => {
        expect(() => {
            productService.updateProduct(0, {
                sellPrice: 1500
            });
        }).toThrow("Invalid product ID");
    });

    test("should return an error when product does not exist", () => {
        productRepository.findById.mockReturnValue(null);

        expect(() => {
            productService.updateProduct(99, {
                sellPrice: 1500
            });
        }).toThrow("Product not found");
    });
});
