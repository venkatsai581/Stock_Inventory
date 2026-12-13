const Product = require("../models/Product");
const StockTransaction = require("../models/StockTransaction");
const { Category, Supplier } = require("../models/catalog");
const { runAtomic } = require("../config/db");
const { ensureEntry } = require("../utils/catalogSync");
const escapeRegex = require("../utils/escapeRegex");
const STATUS = require("../utils/stockStatus");
const HttpError = require("../utils/httpError");

const normaliseCatalog = async (data) => {
    if (data.category !== undefined) data.category = await ensureEntry(Category, data.category);
    if (data.supplier !== undefined) data.supplier = await ensureEntry(Supplier, data.supplier);
};

const createProduct = async (req, res) => {
    const data = { ...req.data };

    if (await Product.exists({ sku: data.sku.toUpperCase() })) {
        throw new HttpError(409, "That SKU is already in use");
    }
    await normaliseCatalog(data);

    const product = await runAtomic(async (session) => {
        const [created] = await Product.create([data], { session });

        // Opening stock is part of the history too
        if (created.quantity > 0) {
            await StockTransaction.create([{
                product: created._id,
                productName: created.name,
                sku: created.sku,
                type: "IN",
                quantity: created.quantity,
                previousQuantity: 0,
                newQuantity: created.quantity,
                note: "Opening stock",
                performedBy: req.user._id,
                performedByName: req.user.name
            }], { session });
        }
        return created;
    });

    res.status(201).json({ success: true, message: "Product created successfully", data: product });
};

const getProducts = async (req, res) => {
    const { search, category, supplier, status } = req.data;
    const filter = { ...(status && STATUS[status]) };

    if (category) filter.category = category;
    if (supplier) filter.supplier = supplier;
    if (search) {
        const pattern = new RegExp(escapeRegex(search), "i");
        filter.$or = [{ name: pattern }, { sku: pattern }];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: products.length, data: products });
};

const getProductById = async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) throw new HttpError(404, "Product not found");
    res.json({ success: true, data: product });
};

const updateProduct = async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) throw new HttpError(404, "Product not found");

    const data = { ...req.data };
    await normaliseCatalog(data);

    // Only declared fields are applied; quantity is not one of them
    product.set(data);
    await product.save();

    res.json({ success: true, message: "Product updated successfully", data: product });
};

const deleteProduct = async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw new HttpError(404, "Product not found");
    res.json({ success: true, message: "Product deleted successfully" });
};

module.exports = { createProduct, getProducts, getProductById, updateProduct, deleteProduct };
