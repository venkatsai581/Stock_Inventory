const Product = require("../models/Product");
const StockTransaction = require("../models/StockTransaction");
const STATUS = require("../utils/stockStatus");

// The database does the arithmetic, so this stays fast as data grows
const getDashboardStats = async (req, res) => {
    const value = { $multiply: ["$price", "$quantity"] };

    const [totals, categories, lowStockProducts, outOfStockProducts, recentTransactions] =
        await Promise.all([
            Product.aggregate([{ $group: {
                _id: null,
                totalProducts: { $sum: 1 },
                totalQuantity: { $sum: "$quantity" },
                inventoryValue: { $sum: value }
            } }]),
            Product.aggregate([
                { $group: { _id: "$category", value: { $sum: value }, units: { $sum: "$quantity" } } },
                { $sort: { value: -1 } },
                { $limit: 8 }
            ]),
            Product.find(STATUS.low).sort({ quantity: 1 }),
            Product.find(STATUS.out).sort({ name: 1 }),
            StockTransaction.find().sort({ createdAt: -1 }).limit(6)
        ]);

    const { totalProducts = 0, totalQuantity = 0, inventoryValue = 0 } = totals[0] || {};

    res.json({
        success: true,
        stats: {
            totalProducts,
            totalQuantity,
            inventoryValue: Math.round(inventoryValue * 100) / 100,
            lowStockCount: lowStockProducts.length,
            outOfStockCount: outOfStockProducts.length
        },
        categories: categories.map((c) => ({ name: c._id, value: Math.round(c.value * 100) / 100, units: c.units })),
        lowStockProducts,
        outOfStockProducts,
        recentTransactions
    });
};

module.exports = { getDashboardStats };
