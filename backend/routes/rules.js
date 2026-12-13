const { body } = require("express-validator");

// Reusable field rules. isString() also blocks objects such as { "$ne": null }
const text = (field, label, max, { optional = false, required = true } = {}) => {
    let chain = body(field);
    if (optional) chain = chain.optional();
    chain = chain.isString().withMessage(`${label} must be text`).bail().trim();
    if (required) chain = chain.notEmpty().withMessage(`${label} is required`).bail();
    return chain.isLength({ max }).withMessage(`${label} can be at most ${max} characters`);
};

const email = () =>
    body("email").isString().bail().trim().toLowerCase().isEmail().withMessage("Enter a valid email address");

const newPassword = (field = "password") =>
    body(field)
        .isString().bail()
        .isLength({ min: 8 }).withMessage("Password must contain at least 8 characters").bail()
        .custom((v) => Buffer.byteLength(v) <= 72).withMessage("Password is too long");

module.exports = { text, email, newPassword };
