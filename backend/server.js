
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const morgan = require("morgan");

dotenv.config();

const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const stockRoutes = require("./routes/stockRoutes");
const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const app = express();

// 1. Security middleware
app.use(helmet());

// 2. CORS configuration
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

// 3. Parse incoming JSON requests
app.use(express.json({ limit: "10kb" }));

// 4. Parse URL-encoded requests
app.use(express.urlencoded({ extended: true }));

// 5. HTTP request logging
app.use(morgan("dev"));

// 6. Temporary debugging middleware
app.use((req, res, next) => {
    if (req.path === "/api/products" && req.method === "POST") {
        console.log("Content-Type:", req.headers["content-type"]);
        console.log("Received body:", req.body);
    }

    next();
});

// 7. Product API routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/dashboard", dashboardRoutes);
// 8. Welcome route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "StockPilot API is running successfully!"
    });
});

// 9. Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "Healthy",
        application: "StockPilot"
    });
});

// 10. Start server after database connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(
                `StockPilot server running on port ${PORT}`
            );
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
