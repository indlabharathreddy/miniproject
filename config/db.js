
const mongoose = require('mongoose');

async function connectDB() {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
        throw new Error("MONGO_URI environment variable is not set");
    }

    try {
        await mongoose.connect(mongoUri);

        console.log("MongoDB Connected Successfully");
        console.log("Connected to MongoDB", {
            connectionId: mongoose.connection.id,
            host: mongoose.connection.host,
            port: mongoose.connection.port,
            name: mongoose.connection.name
        });
    } catch (err) {
        console.error("MongoDB Connection Failed:", err.message);
        throw err;
    }
}

module.exports = connectDB;