const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

// Fail at startup, with a clear message, instead of failing on the first login
const checkEnv = () => {
    const problems = [];

    if (!process.env.MONGO_URI) problems.push("MONGO_URI is missing");
    if (!process.env.JWT_SECRET) problems.push("JWT_SECRET is missing");
    else if (process.env.JWT_SECRET.length < 32) {
        problems.push("JWT_SECRET must be at least 32 characters");
    }

    if (problems.length) {
        throw new Error(`${problems.join("; ")}. See backend/.env.example`);
    }
};

module.exports = { checkEnv };
