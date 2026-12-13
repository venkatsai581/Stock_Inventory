const express = require("express");
const { body } = require("express-validator");
const catalogController = require("../controllers/catalogController");
const { Category, Supplier } = require("../models/catalog");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const { validate, validId } = require("../middleware/validate");
const { text } = require("./rules");

const optionalText = (field, label, max) => text(field, label, max, { optional: true, required: false });

const build = (Model, field, label, rules) => {
    const router = express.Router();
    const controller = catalogController(Model, field, label);
    const check = validate([text("name", "Name", 80), ...rules]);

    router.use(protect);
    router.get("/", controller.list);
    router.post("/", adminOnly, check, controller.create);
    router.put("/:id", adminOnly, validId, check, controller.update);
    router.delete("/:id", adminOnly, validId, controller.remove);
    return router;
};

module.exports = {
    categoryRoutes: build(Category, "category", "Category", [optionalText("description", "Description", 300)]),
    supplierRoutes: build(Supplier, "supplier", "Supplier", [
        optionalText("contactPerson", "Contact person", 60),
        optionalText("phone", "Phone", 20),
        body("email").optional({ values: "falsy" }).isString().bail().trim().isEmail()
            .withMessage("Enter a valid email address"),
        optionalText("address", "Address", 300)
    ])
};
