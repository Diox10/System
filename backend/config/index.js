const dotenv = require("dotenv");
const path = require("path");

const envFile = path.resolve(__dirname, "../.env");

dotenv.config({ path: envFile });

module.exports = {
    port: process.env.PORT || 5000,
    db: {
        host: process.env.DB_HOST || "localhost",
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "hotel_management"
    },
    auth: {
        jwtSecret: process.env.JWT_SECRET || "change_this_secret",
        jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
};
