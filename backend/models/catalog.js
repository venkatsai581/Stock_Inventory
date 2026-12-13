const mongoose = require("mongoose");

// "Electronics" and "electronics" are the same entry
const COLLATION = { locale: "en", strength: 2 };

const build = (modelName, extraFields) => {
    const schema = new mongoose.Schema(
        {
            name: { type: String, required: true, trim: true, maxlength: 80 },
            ...extraFields
        },
        { timestamps: true }
    );
    schema.index({ name: 1 }, { unique: true, collation: COLLATION });
    return mongoose.model(modelName, schema);
};

const text = (maxlength) => ({ type: String, trim: true, default: "", maxlength });

module.exports = {
    COLLATION,
    Category: build("Category", { description: text(300) }),
    Supplier: build("Supplier", {
        contactPerson: text(60),
        phone: text(20),
        email: text(100),
        address: text(300)
    })
};
