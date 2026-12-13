const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 60 },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        // select:false keeps the hash out of every query unless explicitly requested
        password: { type: String, required: true, select: false },
        role: { type: String, enum: ["admin", "staff"], default: "staff" },
        isActive: { type: Boolean, default: true },
        // Increased on password change, which signs out older tokens
        tokenVersion: { type: Number, default: 0 }
    },
    { timestamps: true }
);

userSchema.pre("save", async function () {
    if (this.isModified("password")) {
        this.password = await bcrypt.hash(this.password, 12);
    }
});

userSchema.methods.comparePassword = function (entered) {
    return bcrypt.compare(entered, this.password);
};

userSchema.methods.toPublic = function () {
    return {
        id: this._id,
        name: this.name,
        email: this.email,
        role: this.role,
        isActive: this.isActive,
        createdAt: this.createdAt
    };
};

module.exports = mongoose.model("User", userSchema);
