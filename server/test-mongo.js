const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error("No MONGODB_URI found");
    process.exit(1);
}

console.log("Connecting to:", MONGODB_URI.replace(/:([^@]+)@/, ":****@"));

mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log("✅ Connection Successful!");
        process.exit(0);
    })
    .catch(err => {
        console.error("❌ Connection Failed:", err.message);
        process.exit(1);
    });
