const mongoose = require("mongoose");

const wholeNumber = {
    validator: Number.isInteger,
    message: "{PATH} must be a whole number"
};

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 100 },
        sku: { type: String, required: true, unique: true, trim: true, uppercase: true, maxlength: 40 },
        description: { type: String, trim: true, default: "", maxlength: 500 },
        category: { type: String, required: true, trim: true, maxlength: 60 },
        supplier: { type: String, trim: true, default: "", maxlength: 80 },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 0, validate: wholeNumber },
        reorderLevel: { type: Number, default: 10, min: 0, validate: wholeNumber }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
