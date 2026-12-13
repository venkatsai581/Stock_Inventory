
const Product = require("../models/Product");

// Get dashboard statistics and stock alerts
const getDashboardStats = async (req, res) => {
    try {
        const products = await Product.find().sort({ name: 1 });

        const totalProducts = products.length;

        const totalQuantity = products.reduce(
            (total, product) => total + Number(product.quantity || 0),
            0
        );

        const inventoryValue = products.reduce(
            (total, product) =>
                total + Number(product.price || 0) * Number(product.quantity || 0),
            0
        );

        const outOfStockProducts = products.filter(
            product => Number(product.quantity) === 0
        );

        const lowStockProducts = products.filter(
            product =>
                Number(product.quantity) > 0 &&
                Number(product.quantity) <= Number(product.reorderLevel || 0)
        );

        res.status(200).json({
            success: true,
            stats: {
                totalProducts,
                totalQuantity,
                inventoryValue,
                lowStockCount: lowStockProducts.length,
                outOfStockCount: outOfStockProducts.length
            },
            lowStockProducts,
            outOfStockProducts
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to load dashboard statistics",
            error: error.message
        });
    }
};

module.exports = { getDashboardStats };
