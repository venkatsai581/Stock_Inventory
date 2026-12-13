const Product = require("../models/Product");
const { COLLATION } = require("../models/catalog");
const HttpError = require("../utils/httpError");

// Categories and suppliers behave the same way; "field" is the matching Product field
module.exports = (Model, field, label) => ({
    list: async (req, res) => {
        const [entries, usage] = await Promise.all([
            Model.find().sort({ name: 1 }).collation(COLLATION).lean(),
            Product.aggregate([{ $group: {
                _id: `$${field}`,
                products: { $sum: 1 },
                units: { $sum: "$quantity" },
                value: { $sum: { $multiply: ["$price", "$quantity"] } }
            } }])
        ]);
        const byName = new Map(usage.map((u) => [u._id, u]));

        res.json({ success: true, data: entries.map((entry) => {
            const { products = 0, units = 0, value = 0 } = byName.get(entry.name) || {};
            return { ...entry, products, units, value };
        }) });
    },

    create: async (req, res) => {
        if (await Model.exists({ name: req.data.name }).collation(COLLATION)) {
            throw new HttpError(409, `${label} already exists`);
        }
        const entry = await Model.create(req.data);
        res.status(201).json({ success: true, message: `${label} added`, data: entry });
    },

    update: async (req, res) => {
        const entry = await Model.findById(req.params.id);
        if (!entry) throw new HttpError(404, `${label} not found`);

        const oldName = entry.name;
        entry.set(req.data);
        await entry.save();

        // A rename carries through to every product that used the old name
        if (entry.name !== oldName) {
            await Product.updateMany({ [field]: oldName }, { [field]: entry.name });
        }
        res.json({ success: true, message: `${label} updated`, data: entry });
    },

    remove: async (req, res) => {
        const entry = await Model.findById(req.params.id);
        if (!entry) throw new HttpError(404, `${label} not found`);

        const inUse = await Product.countDocuments({ [field]: entry.name });
        if (inUse) {
            throw new HttpError(409, `${inUse} product(s) still use this ${label.toLowerCase()}. Reassign them first.`);
        }
        await entry.deleteOne();
        res.json({ success: true, message: `${label} deleted` });
    }
});
