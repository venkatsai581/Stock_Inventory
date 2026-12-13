
const express = require("express");
const {
    body,
    validationResult
} = require("express-validator");

const {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

// Validate product information
const productValidation = [
    body("name")
        .isString()
        .trim()
        .notEmpty()
        .withMessage("Product name is required"),

    body("sku")
        .isString()
        .trim()
        .notEmpty()
        .withMessage("SKU is required"),

    body("category")
        .isString()
        .trim()
        .notEmpty()
        .withMessage("Category is required"),

    body("price")
        .custom((value) => {
            return (
                value !== "" &&
                value !== null &&
                typeof value !== "boolean" &&
                Number.isFinite(Number(value)) &&
                Number(value) >= 0
            );
        })
        .withMessage("Price must be zero or greater"),

    body("quantity")
        .custom((value) => {
            return (
                value !== "" &&
                value !== null &&
                typeof value !== "boolean" &&
                Number.isInteger(Number(value)) &&
                Number(value) >= 0
            );
        })
        .withMessage("Quantity must be a non-negative whole number"),

    body("reorderLevel")
        .optional()
        .custom((value) => {
            return (
                value !== "" &&
                value !== null &&
                typeof value !== "boolean" &&
                Number.isInteger(Number(value)) &&
                Number(value) >= 0
            );
        })
        .withMessage("Reorder level must be a non-negative whole number")
];

// Validation middleware
const checkValidation = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array()
        });
    }

    next();
};

// CREATE PRODUCT - Admin only
router.post(
    "/",
    protect,
    adminOnly,
    productValidation,
    checkValidation,
    createProduct
);

// GET ALL PRODUCTS - Admin and Staff
router.get("/", protect, getProducts);

// GET SINGLE PRODUCT - Admin and Staff
router.get("/:id", protect, getProductById);

// UPDATE PRODUCT - Admin only
router.put(
    "/:id",
    protect,
    adminOnly,
    productValidation,
    checkValidation,
    updateProduct
);

// DELETE PRODUCT - Admin only
router.delete(
    "/:id",
    protect,
    adminOnly,
    deleteProduct
);

module.exports = router;
