const mongoose = require("mongoose");

let supportsTransactions = false;

const connectDB = async (uri = process.env.MONGO_URI) => {
    await mongoose.connect(uri);

    // Atlas and replica sets support transactions; a single local mongod does not
    const hello = await mongoose.connection.db.admin().command({ hello: 1 });
    supportsTransactions = Boolean(hello.setName || hello.msg === "isdbgrid");

    console.log(`MongoDB connected: ${mongoose.connection.host}`);
};

// Run several writes as one unit whenever the database allows it
const runAtomic = async (work) => {
    if (!supportsTransactions) return work(null);

    const session = await mongoose.startSession();
    try {
        return await session.withTransaction(() => work(session));
    } finally {
        await session.endSession();
    }
};

module.exports = { connectDB, runAtomic };
