const jwt = require("jsonwebtoken");
const User = require("../models/User");
const HttpError = require("../utils/httpError");

const signToken = (user) =>
    jwt.sign({ id: user._id, tv: user.tokenVersion }, process.env.JWT_SECRET, {
        algorithm: "HS256",
        expiresIn: process.env.JWT_EXPIRES_IN || "8h"
    });

const session = (res, user, status, message) =>
    res.status(status).json({
        success: true,
        message,
        token: signToken(user),
        user: user.toPublic()
    });

// Tells the login screen whether the first admin still has to be created
const getStatus = async (req, res) => {
    res.json({ success: true, setupRequired: !(await User.exists({})) });
};

let creatingAdmin = false;

const registerAdmin = async (req, res) => {
    // The flag stops two simultaneous requests from both becoming admin
    if (creatingAdmin || (await User.exists({}))) {
        throw new HttpError(403, "Admin account already exists. Registration is closed.");
    }

    creatingAdmin = true;
    try {
        const user = await User.create({ ...req.data, role: "admin" });
        session(res, user, 201, "Admin account created successfully");
    } finally {
        creatingAdmin = false;
    }
};

const loginUser = async (req, res) => {
    const { email, password } = req.data;
    const user = await User.findOne({ email }).select("+password");

    if (!user || !user.isActive || !(await user.comparePassword(password))) {
        throw new HttpError(401, "Invalid email or password");
    }

    session(res, user, 200, "Login successful");
};

const getMe = (req, res) => {
    res.json({ success: true, user: req.user.toPublic() });
};

const changePassword = async (req, res) => {
    const user = await User.findById(req.user._id).select("+password");

    if (!(await user.comparePassword(req.data.currentPassword))) {
        throw new HttpError(400, "Current password is incorrect");
    }

    user.password = req.data.newPassword;
    user.tokenVersion += 1;
    await user.save();

    session(res, user, 200, "Password changed successfully");
};

module.exports = { getStatus, registerAdmin, loginUser, getMe, changePassword };
