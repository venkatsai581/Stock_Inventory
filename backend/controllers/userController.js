const User = require("../models/User");
const HttpError = require("../utils/httpError");

const listUsers = async (req, res) => {
    const users = await User.find().sort({ role: 1, name: 1 });
    res.json({ success: true, data: users.map((u) => u.toPublic()) });
};

const createStaff = async (req, res) => {
    if (await User.exists({ email: req.data.email })) {
        throw new HttpError(409, "Email already registered");
    }

    const staff = await User.create({ ...req.data, role: "staff" });
    res.status(201).json({
        success: true,
        message: "Staff account created successfully",
        user: staff.toPublic()
    });
};

// Admins manage staff only, so an admin can never lock the system out
const updateStaff = async (req, res) => {
    const staff = await User.findOne({ _id: req.params.id, role: "staff" });
    if (!staff) throw new HttpError(404, "Staff account not found");

    const { name, isActive, password } = req.data;
    if (name !== undefined) staff.name = name;
    if (isActive !== undefined) staff.isActive = isActive;
    if (password !== undefined) staff.password = password;
    if (password !== undefined || isActive === false) staff.tokenVersion += 1;
    await staff.save();

    res.json({ success: true, message: "Staff account updated", user: staff.toPublic() });
};

module.exports = { listUsers, createStaff, updateStaff };
