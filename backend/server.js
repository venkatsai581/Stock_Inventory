const { checkEnv } = require("./config/env");
const { connectDB } = require("./config/db");
const { syncCatalog } = require("./utils/catalogSync");
const app = require("./app");

const start = async () => {
    try {
        checkEnv();
        await connectDB();
        await syncCatalog();

        const port = process.env.PORT || 5000;
        const server = app.listen(port, (error) => {
            if (error) {
                console.error(`Could not listen on port ${port}: ${error.message}`);
                process.exit(1);
            }
            console.log(`StockPilot server running on port ${port}`);
        });

        for (const signal of ["SIGINT", "SIGTERM"]) {
            process.on(signal, () => server.close(() => process.exit(0)));
        }
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

start();
