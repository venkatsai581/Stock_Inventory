const Product = require("../models/Product");
const StockTransaction = require("../models/StockTransaction");
const { runAtomic } = require("../config/db");
const escapeRegex = require("../utils/escapeRegex");
const HttpError = require("../utils/httpError");

const moveStock = (type) => async (req, res) => {
    const { productId, quantity, note } = req.data;
    const change = type === "IN" ? quantity : -quantity;

    const result = await runAtomic(async (session) => {
        // Check and update in ONE database operation, so two users
        // removing stock at the same time can never oversell
        const filter = { _id: productId };
        if (type === "OUT") filter.quantity = { $gte: quantity };

        const product = await Product.findOneAndUpdate(
            filter,
            { $inc: { quantity: change } },
            { returnDocument: "after", session }
        );

        if (!product) {
            const current = await Product.findById(productId).session(session);
            if (!current) throw new HttpError(404, "Product not found");
            throw new HttpError(400, `Insufficient stock. Only ${current.quantity} available.`);
        }

        try {
            const [transaction] = await StockTransaction.create([{
                product: product._id,
                productName: product.name,
                sku: product.sku,
                type,
                quantity,
                previousQuantity: product.quantity - change,
                newQuantity: product.quantity,
                note: note || (type === "IN" ? "Stock added" : "Stock removed"),
                performedBy: req.user._id,
                performedByName: req.user.name
            }], { session });

            return { product, transaction };
        } catch (error) {
            // Without transaction support, undo the quantity change by hand
            if (!session) await Product.updateOne({ _id: productId }, { $inc: { quantity: -change } });
            throw error;
        }
    });

    res.status(201).json({
        success: true,
        message: `Stock ${type === "IN" ? "added" : "removed"} successfully.`,
        ...result
    });
};

const buildFilter = ({ type, search, from, to }) => {
    const filter = {};
    if (type) filter.type = type;
    if (from || to) {
        filter.createdAt = {};
        if (from) filter.createdAt.$gte = new Date(from);
        if (to) filter.createdAt.$lte = new Date(to);
    }
    if (search) {
        const pattern = new RegExp(escapeRegex(search), "i");
        filter.$or = [{ productName: pattern }, { sku: pattern }, { note: pattern }, { performedByName: pattern }];
    }
    return filter;
};

const getTransactions = async (req, res) => {
    const filter = buildFilter(req.data);
    const page = Number(req.data.page || 1);
    const limit = Number(req.data.limit || 20);

    const [data, totals] = await Promise.all([
        StockTransaction.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
        StockTransaction.aggregate([
            { $match: filter },
            { $group: { _id: "$type", count: { $sum: 1 }, units: { $sum: "$quantity" } } }
        ])
    ]);

    const summary = { IN: { count: 0, units: 0 }, OUT: { count: 0, units: 0 } };
    totals.forEach(({ _id, count, units }) => { summary[_id] = { count, units }; });
    const total = summary.IN.count + summary.OUT.count;

    res.json({ success: true, data, total, page, pages: Math.max(1, Math.ceil(total / limit)), summary });
};

// Quote every cell and neutralise spreadsheet formulas
const csvCell = (value) => {
    let text = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
};

const exportTransactions = async (req, res) => {
    const rows = await StockTransaction.find(buildFilter(req.data)).sort({ createdAt: -1 }).limit(10000).lean();
    const header = ["Date (UTC)", "Product", "SKU", "Type", "Quantity", "Previous", "New", "Note", "User"];
    const lines = rows.map((r) => [
        r.createdAt.toISOString(), r.productName, r.sku, r.type, r.quantity,
        r.previousQuantity, r.newQuantity, r.note, r.performedByName
    ].map(csvCell).join(","));

    res.type("text/csv").attachment("stock-transactions.csv")
        .send("﻿" + [header.map(csvCell).join(","), ...lines].join("\r\n"));
};

module.exports = { stockIn: moveStock("IN"), stockOut: moveStock("OUT"), getTransactions, exportTransactions };
