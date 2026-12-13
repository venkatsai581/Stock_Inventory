// Create an admin, or reset the password of an existing one.
// Usage: npm run create-admin -- "Your Name" you@example.com "new-password"
const mongoose = require("mongoose");
const { checkEnv } = require("../config/env");
const { connectDB } = require("../config/db");
const User = require("../models/User");

(async () => {
    const [name, rawEmail, password] = process.argv.slice(2);

    if (!name || !rawEmail || !password || password.length < 8) {
        console.log('Usage: npm run create-admin -- "Name" email@example.com "password (8+ characters)"');
        process.exit(1);
    }

    checkEnv();
    await connectDB();

    const email = rawEmail.trim().toLowerCase();
    let user = await User.findOne({ email });
    if (user && user.role !== "admin") throw new Error("That email belongs to a staff account");

    if (user) {
        user.set({ name, password, isActive: true, tokenVersion: user.tokenVersion + 1 });
        await user.save();
    } else {
        user = await User.create({ name, email, password, role: "admin" });
    }

    console.log(`Admin ready: ${user.email}`);
    await mongoose.disconnect();
})().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
