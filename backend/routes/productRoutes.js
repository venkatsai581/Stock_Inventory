const express = require("express");
const { body, query } = require("express-validator");
const products = require("../controllers/productController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { validate, validId } = require("../middleware/validate");
const { text } = require("./rules");

const router = express.Router();
router.use(protect);

const number = (field, label, { integer = false, optional = false } = {}) => {
    const chain = optional ? body(field).optional() : body(field);
    return chain
        .custom((v) => (typeof v === "number" || (typeof v === "string" && v.trim() !== "")) &&
            Number(v) >= 0 && Number(v) <= 1e9 && (!integer || Number.isInteger(Number(v))))
        .withMessage(`${label} must be a ${integer ? "whole number" : "number"} of zero or more`)
        .bail()
        .customSanitizer(Number);
};

const fields = [
    text("name", "Product name", 100),
    text("sku", "SKU", 40),
    text("category", "Category", 60),
    text("supplier", "Supplier", 80, { optional: true, required: false }),
    text("description", "Description", 500, { optional: true, required: false }),
    number("price", "Price"),
    number("reorderLevel", "Reorder level", { integer: true, optional: true })
];

const filters = ["search", "category", "supplier"].map((f) => query(f).optional().isString().trim());

router.get("/",
    validate([...filters, query("status").optional({ values: "falsy" }).isIn(["in", "low", "out"])
        .withMessage("Unknown stock status")]),
    products.getProducts);
router.get("/:id", validId, products.getProductById);

router.post("/", adminOnly,
    validate([...fields, number("quantity", "Quantity", { integer: true })]),
    products.createProduct);

// Quantity is deliberately absent: it only changes through Stock In / Stock Out
router.put("/:id", adminOnly, validId, validate(fields), products.updateProduct);
router.delete("/:id", adminOnly, validId, products.deleteProduct);

module.exports = router;
