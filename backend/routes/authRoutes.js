const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { body } = require("express-validator");
const auth = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validate");
const { text, email, newPassword } = require("./rules");

const router = express.Router();

// Slow down password guessing: 10 failed attempts per 15 minutes
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message: "Too many attempts. Try again in 15 minutes." }
});

router.get("/status", auth.getStatus);

router.post("/register", limiter,
    validate([text("name", "Name", 60), email(), newPassword()]),
    auth.registerAdmin);

router.post("/login", limiter,
    validate([body("email").isString().bail().trim().toLowerCase().notEmpty().withMessage("Email is required"),
        body("password").isString().notEmpty().withMessage("Password is required")]),
    auth.loginUser);

router.get("/me", protect, auth.getMe);

router.put("/password", protect, limiter,
    validate([
        body("currentPassword").isString().notEmpty().withMessage("Current password is required"),
        newPassword("newPassword")
    ]),
    auth.changePassword);

module.exports = router;
