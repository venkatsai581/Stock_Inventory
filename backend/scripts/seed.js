// Add demo products, suppliers, categories and 30 days of stock history.
// Safe to run again: products whose SKU already exists are left alone.
const mongoose = require("mongoose");
const { checkEnv } = require("../config/env");
const { connectDB } = require("../config/db");
const Product = require("../models/Product");
const StockTransaction = require("../models/StockTransaction");
const User = require("../models/User");
const { Category, Supplier, COLLATION } = require("../models/catalog");
const { syncCatalog } = require("../utils/catalogSync");

const categories = {
    Electronics: "Computer devices and peripherals",
    Accessories: "Cables, chargers and small add-ons",
    Stationery: "Paper, pens and office supplies",
    Furniture: "Office furniture",
    Networking: "Routers, switches and network cables",
    Storage: "Drives and memory cards",
    Cleaning: "Cleaning and hygiene supplies",
    Pantry: "Tea, coffee and snacks"
};

// Made-up contacts for demonstration only
const suppliers = {
    "Tech Solutions": "Arjun Rao",
    "Cable House": "Meera Nair",
    "Office Mart": "Kiran Reddy",
    "Comfort Works": "Sana Sheikh",
    "NetLink Distributors": "Vikram Das",
    "DataStore India": "Priya Menon",
    "CleanPro Supplies": "Rahul Verma",
    "Daily Pantry Co": "Anita Joseph"
};

// category, supplier, SKU prefix, then [name, price, quantity, reorder level]
const groups = [
    ["Electronics", "Tech Solutions", "ELEC", [
        ["Wireless Mouse", 599, 50, 10], ["Mechanical Keyboard", 2499, 8, 10], ["24 inch Monitor", 9999, 14, 5],
        ["HD Webcam", 1899, 22, 8], ["USB Headset", 1499, 4, 10], ["Bluetooth Speaker", 1299, 31, 8],
        ["Laser Printer", 12499, 3, 2], ["Barcode Scanner", 3299, 0, 4]]],
    ["Accessories", "Cable House", "ACC", [
        ["USB-C Cable", 199, 0, 25], ["HDMI Cable 2m", 249, 64, 20], ["Laptop Stand", 899, 27, 10],
        ["65W Charger", 1599, 9, 12], ["USB Hub 4 Port", 699, 45, 15], ["Mouse Pad", 149, 110, 30],
        ["Power Extension Board", 449, 38, 10]]],
    ["Stationery", "Office Mart", "STAT", [
        ["A4 Paper Ream", 320, 120, 30], ["Blue Ball Pen Box", 120, 75, 20], ["Spiral Notebook", 60, 210, 50],
        ["Stapler", 135, 18, 10], ["Stapler Pins Box", 25, 6, 20], ["Permanent Marker Set", 180, 42, 15],
        ["File Folder Pack", 210, 55, 15], ["Whiteboard 3x2 ft", 1150, 7, 3]]],
    ["Furniture", "Comfort Works", "FURN", [
        ["Office Chair", 5499, 6, 3], ["Work Desk", 7999, 9, 3], ["Filing Cabinet", 6299, 2, 2],
        ["Bookshelf", 3499, 5, 2], ["Visitor Chair", 2199, 16, 6]]],
    ["Networking", "NetLink Distributors", "NET", [
        ["Wi-Fi Router", 2299, 19, 6], ["8 Port Switch", 1199, 12, 5], ["CAT6 Cable 10m", 349, 58, 20],
        ["RJ45 Connector Pack", 199, 8, 15], ["Wi-Fi Range Extender", 1399, 0, 5]]],
    ["Storage", "DataStore India", "STOR", [
        ["32GB Pen Drive", 399, 85, 25], ["64GB Memory Card", 549, 40, 15], ["1TB External HDD", 4299, 11, 5],
        ["500GB SSD", 3799, 5, 6]]],
    ["Cleaning", "CleanPro Supplies", "CLEAN", [
        ["Hand Sanitizer 500ml", 180, 33, 15], ["Surface Disinfectant", 240, 10, 12], ["Tissue Box", 90, 95, 30],
        ["Garbage Bag Roll", 110, 47, 20]]],
    ["Pantry", "Daily Pantry Co", "PANT", [
        ["Tea Powder 1kg", 520, 14, 5], ["Coffee Powder 500g", 480, 3, 5], ["Sugar 1kg", 55, 28, 10],
        ["Biscuit Carton", 600, 17, 6], ["Paper Cups Pack", 130, 62, 20]]]
];

// Deterministic "random" numbers, so every run produces the same data
let state = 7;
const random = (min, max) => {
    state = (state * 48271) % 2147483647;
    return min + (state % (max - min + 1));
};

const daysAgo = (days) => {
    const date = new Date(Date.now() - days * 86400000 - random(1, 36000) * 1000);
    return date;
};

// Build a history that starts with opening stock and ends at today's quantity
const historyFor = (product, user) => {
    const changes = [];
    let level = product.quantity;

    // Work backwards from the current quantity so stock never goes below zero
    for (let day = random(0, 5), i = random(2, 5); i > 0; i--, day += random(2, 6)) {
        const out = random(0, 2) > 0 || level === 0; // more sales than deliveries
        const amount = out ? random(1, 8) : random(1, Math.min(level, 10));
        const previous = out ? level + amount : level - amount;
        changes.unshift({ day, type: out ? "OUT" : "IN", quantity: amount, previous, next: level });
        level = previous;
    }
    if (level > 0) changes.unshift({ day: 30, type: "IN", quantity: level, previous: 0, next: level, opening: true });

    return changes.map((c) => {
        const date = daysAgo(c.day);
        const notes = c.type === "IN" ? ["Purchase received", "Supplier delivery", "Customer return"]
            : ["Customer order", "Issued to department", "Counter sale"];
        return {
            product: product._id, productName: product.name, sku: product.sku,
            type: c.type, quantity: c.quantity, previousQuantity: c.previous, newQuantity: c.next,
            note: c.opening ? "Opening stock" : notes[random(0, 2)],
            performedBy: user?._id, performedByName: user?.name || "",
            createdAt: date, updatedAt: date
        };
    });
};

(async () => {
    checkEnv();
    await connectDB();
    await syncCatalog();

    const admin = await User.findOne({ role: "admin" });
    const existing = new Set(await Product.distinct("sku"));
    let added = 0;
    let movements = 0;

    for (const [category, supplier, prefix, items] of groups) {
        for (const [index, [name, price, quantity, reorderLevel]] of items.entries()) {
            const sku = `DEMO-${prefix}-${String(index + 1).padStart(3, "0")}`;
            if (existing.has(sku)) continue;

            const product = await Product.create({ name, sku, category, supplier, price, quantity, reorderLevel });
            const history = historyFor(product, admin);
            // Keep the past dates instead of stamping everything with "now"
            await StockTransaction.insertMany(history, { timestamps: false });
            added += 1;
            movements += history.length;
        }
    }

    await syncCatalog();

    // Fill in details only where they are still empty
    for (const [name, description] of Object.entries(categories)) {
        await Category.updateOne({ name, description: "" }, { description }).collation(COLLATION);
    }
    let number = 0;
    for (const [name, contactPerson] of Object.entries(suppliers)) {
        number += 1;
        const slug = name.toLowerCase().replace(/[^a-z]/g, "");
        await Supplier.updateOne({ name, contactPerson: "" }, {
            contactPerson, phone: `00000 0000${number}`, email: `sales@${slug}.example.com`,
            address: "Sample address, Hyderabad"
        }).collation(COLLATION);
    }

    console.log(`Added ${added} demo products and ${movements} stock movements.`);
    await mongoose.disconnect();
})().catch((error) => {
    console.error(error.message);
    process.exit(1);
});