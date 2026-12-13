
const Product = require("../models/Product");
const StockTransaction = require("../models/StockTransaction");

// STOCK IN
const stockIn = async (req, res) => {
    try {
        const { productId, quantity, note } = req.body;

        if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid product ID and positive quantity are required."
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const previousQuantity = product.quantity;
        const newQuantity = previousQuantity + quantity;

        product.quantity = newQuantity;
        await product.save();

        const transaction = await StockTransaction.create({
            product: product._id,
            productName: product.name,
            sku: product.sku,
            type: "IN",
            quantity,
            previousQuantity,
            newQuantity,
            note: note || "Stock added"
        });

        res.status(201).json({
            success: true,
            message: "Stock added successfully.",
            product,
            transaction
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// STOCK OUT
const stockOut = async (req, res) => {
    try {
        const { productId, quantity, note } = req.body;

        if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid product ID and positive quantity are required."
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        if (product.quantity < quantity) {
            return res.status(400).json({
                success: false,
                message: "Insufficient stock available."
            });
        }

        const previousQuantity = product.quantity;
        const newQuantity = previousQuantity - quantity;

        product.quantity = newQuantity;
        await product.save();

        const transaction = await StockTransaction.create({
            product: product._id,
            productName: product.name,
            sku: product.sku,
            type: "OUT",
            quantity,
            previousQuantity,
            newQuantity,
            note: note || "Stock removed"
        });

        res.status(201).json({
            success: true,
            message: "Stock removed successfully.",
            product,
            transaction
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL STOCK TRANSACTIONS
const getTransactions = async (req, res) => {
    try {
        const transactions = await StockTransaction.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: transactions.length,
            data: transactions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    stockIn,
    stockOut,
    getTransactions
};
