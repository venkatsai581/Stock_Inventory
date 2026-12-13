const { validationResult, matchedData, param } = require("express-validator");

// Stop on validation errors and keep only the fields that were declared
const validate = (rules) => [
    ...rules,
    (req, res, next) => {
        const result = validationResult(req);

        if (!result.isEmpty()) {
            const errors = result.array({ onlyFirstError: true });
            return res.status(400).json({
                success: false,
                message: errors.map((e) => e.msg).join(". "),
                errors: errors.map((e) => ({ field: e.path, message: e.msg }))
            });
        }

        req.data = matchedData(req, { locations: ["body", "query"] });
        next();
    }
];

const validId = validate([param("id").isMongoId().withMessage("Invalid ID")]);

module.exports = { validate, validId };
