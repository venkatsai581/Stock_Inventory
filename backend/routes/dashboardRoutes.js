
const express = require("express");
const router = express.Router();

const { getDashboardStats } = require("../controllers/dashboardController");
const { protect } = require("../middleware/authMiddleware");

// Only logged-in users can view dashboard statistics
router.get("/stats", protect, getDashboardStats);

module.exports = router;
