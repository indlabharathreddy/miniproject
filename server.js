require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

const app = express();
const routes = require("./routes/users.js");
app.use("/", routes);


if (process.env.TRUST_PROXY) {
    const trustProxy = process.env.TRUST_PROXY;
    app.set("trust proxy", /^\d+$/.test(trustProxy) ? Number(trustProxy) : trustProxy);
}

app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : false
}));

// Rate Limiting: 15 minutes, max 100 requests per IP
app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false
}));

app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
    res.json({
        message: "Secure Banking API Running"
    });
});

app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Invalid JSON payload" });
    }
    if (err.type === "entity.too.large") {
        return res.status(413).json({ error: "Payload too large" });
    }

    const status = err.status || err.statusCode || 500;
    const message = status >= 500 ? "Internal server error" : err.message;
    if (status >= 500) {
        console.error("Unhandled error:", err);
    }
    return res.status(status).json({ error: message });
});

const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;
        const server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

        server.on("error", (err) => {
            console.error("HTTP server error:", err.message);
            process.exit(1);
        });

        let isShuttingDown = false;
        const shutdown = (signal) => {
            if (isShuttingDown) return;
            isShuttingDown = true;
            console.log(`Received ${signal}, shutting down gracefully...`);
            server.close(async () => {
                try {
                    await mongoose.connection.close();
                    process.exit(0);
                } catch (err) {
                    console.error("Error closing MongoDB connection:", err.message);
                    process.exit(1);
                }
            });
        };

        process.on("SIGINT", () => shutdown("SIGINT"));
        process.on("SIGTERM", () => shutdown("SIGTERM"));

        return server;
    } catch (err) {
        console.error("Server startup failed:", err.message);
        process.exit(1);
    }
};

if (require.main === module) {
    startServer();
}

module.exports = { app, startServer };