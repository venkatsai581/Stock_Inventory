const mongoose = require("mongoose");

const stockTransactionSchema = new mongoose.Schema(
    {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        // Name and SKU are copied so history survives product deletion
        productName: { type: String, required: true },
        sku: { type: String, required: true },
        type: { type: String, enum: ["IN", "OUT"], required: true },
        quantity: { type: Number, required: true, min: 1 },
        previousQuantity: { type: Number, required: true },
        newQuantity: { type: Number, required: true },
        note: { type: String, default: "", maxlength: 200 },
        performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        performedByName: { type: String, default: "" }
    },
    { timestamps: true }
);

stockTransactionSchema.index({ createdAt: -1 });

module.exports = mongoose.model("StockTransaction", stockTransactionSchema);
