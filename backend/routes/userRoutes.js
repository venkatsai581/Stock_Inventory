const express = require("express");
const { body } = require("express-validator");
const users = require("../controllers/userController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { validate, validId } = require("../middleware/validate");
const { text, email, newPassword } = require("./rules");

const router = express.Router();
router.use(protect, adminOnly);

router.get("/", users.listUsers);
router.post("/", validate([text("name", "Name", 60), email(), newPassword()]), users.createStaff);
router.patch("/:id", validId,
    validate([
        text("name", "Name", 60, { optional: true }),
        body("isActive").optional().isBoolean({ strict: true }).withMessage("isActive must be true or false"),
        newPassword().optional()
    ]),
    users.updateStaff);

module.exports = router;
