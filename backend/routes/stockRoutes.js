
const express = require("express");
const router = express.Router();

const {
    stockIn,
    stockOut,
    getTransactions
} = require("../controllers/stockController");

const { protect } = require("../middleware/authMiddleware");

// Stock In - Admin and Staff
router.post("/in", protect, stockIn);

// Stock Out - Admin and Staff
router.post("/out", protect, stockOut);

// Transaction History - Admin and Staff
router.get("/transactions", protect, getTransactions);

module.exports = router;
