const Product = require("../models/Product");
const { Category, Supplier, COLLATION } = require("../models/catalog");

// Find or create the entry and return its stored spelling
const ensureEntry = async (Model, name) => {
    if (!name) return "";

    const entry = await Model.findOneAndUpdate(
        { name },
        { $setOnInsert: { name } },
        { upsert: true, returnDocument: "after", collation: COLLATION }
    );
    return entry.name;
};

// Register categories and suppliers already used by existing products
const syncCatalog = async () => {
    await Promise.all([Category.init(), Supplier.init()]);

    for (const [Model, field] of [[Category, "category"], [Supplier, "supplier"]]) {
        for (const name of await Product.distinct(field)) {
            if (!name?.trim()) continue;
            const stored = await ensureEntry(Model, name.trim());
            await Product.updateMany({ [field]: name }, { [field]: stored });
        }
    }
};

module.exports = { ensureEntry, syncCatalog };
