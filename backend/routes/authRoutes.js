const express = require("express");
const router = express.Router();

const {
    registerAdmin,
    loginUser,
    getMe,
    createStaff
} = require("../controllers/authController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

router.post("/register", registerAdmin);
router.post("/login", loginUser);

// Protected routes
router.get("/me", protect, getMe);

// Only Admin can create Staff
router.post("/staff", protect, adminOnly, createStaff);

module.exports = router;