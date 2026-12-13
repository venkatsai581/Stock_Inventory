const jwt = require("jsonwebtoken");
const User = require("../models/User");
const HttpError = require("../utils/httpError");

// Verify that the request carries a valid token for an active account
const protect = async (req, res, next) => {
    const [scheme, token] = (req.headers.authorization || "").split(" ");

    if (scheme !== "Bearer" || !token) {
        throw new HttpError(401, "Not authorized. Please login.");
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    } catch {
        throw new HttpError(401, "Invalid or expired token. Please login again.");
    }

    // The role is always read from the database, never trusted from the token
    const user = await User.findById(decoded.id);

    if (!user || !user.isActive || user.tokenVersion !== decoded.tv) {
        throw new HttpError(401, "Your session is no longer valid. Please login again.");
    }

    req.user = user;
    next();
};

// Allow only the listed roles
const allowRoles = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
        throw new HttpError(403, "Access denied. Admin permission required.");
    }
    next();
};

module.exports = { protect, adminOnly: allowRoles("admin"), allowRoles };
