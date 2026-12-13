const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { categoryRoutes, supplierRoutes } = require("./routes/catalogRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Behind a hosting proxy (Render, Railway, Nginx) set TRUST_PROXY=1 so rate limits see real visitor addresses
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));

// "upgrade-insecure-requests" is off so the app also works over plain HTTP on a local network
app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
app.use(cors({
    origin: (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((s) => s.trim()),
    exposedHeaders: ["Content-Disposition"]
}));
app.use(express.json({ limit: "10kb" }));
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

app.get("/api/health", (req, res) => {
    res.json({ success: true, status: "Healthy", application: "StockPilot" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/categories", categoryRoutes);
app.use("/api/suppliers", supplierRoutes);
app.use("/api/stock", require("./routes/stockRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));
app.use("/api", notFound);

// In production the same server also delivers the built React app
const dist = path.join(__dirname, "..", "frontend", "dist");
if (fs.existsSync(path.join(dist, "index.html"))) {
    app.use(express.static(dist));
    app.get("/{*splat}", (req, res) => res.sendFile("index.html", { root: dist }));
}

app.use(errorHandler);

module.exports = app;
