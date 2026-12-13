const express = require("express");
const { body, query } = require("express-validator");
const stock = require("../controllers/stockController");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { text } = require("./rules");

const router = express.Router();
router.use(protect);

const movement = validate([
    body("productId").isMongoId().withMessage("Select a valid product"),
    body("quantity")
        .custom((v) => Number.isInteger(v) && v > 0 && v <= 1000000)
        .withMessage("Quantity must be a whole number from 1 to 1,000,000"),
    text("note", "Note", 200, { optional: true, required: false })
]);

const filters = [
    query("type").optional({ values: "falsy" }).isIn(["IN", "OUT"]).withMessage("Unknown type"),
    query("search").optional().isString().trim(),
    query("from").optional({ values: "falsy" }).isISO8601().withMessage("Invalid start date"),
    query("to").optional({ values: "falsy" }).isISO8601().withMessage("Invalid end date")
];

router.post("/in", movement, stock.stockIn);
router.post("/out", movement, stock.stockOut);

router.get("/transactions",
    validate([...filters,
        query("page").optional().isInt({ min: 1 }),
        query("limit").optional().isInt({ min: 1, max: 100 })]),
    stock.getTransactions);
router.get("/transactions/export", validate(filters), stock.exportTransactions);

module.exports = router;
