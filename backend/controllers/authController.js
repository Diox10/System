const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db");
const config = require("../config");
const { success, error } = require("../utils/response");

async function login(req, res) {
    const { username, password } = req.body;

    try {
        const [rows] = await db.query(
            "SELECT id, username, password, role, status, hotel_id FROM users WHERE username = ?",
            [username]
        );

        if (!rows.length) {
            return error(res, "Invalid credentials", 401);
        }

        const user = rows[0];

        if (user.status !== "active") {
            return error(res, "Account is inactive", 403);
        }

        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return error(res, "Invalid credentials", 401);
        }

        const token = jwt.sign(
            {
                userId: user.id,
                username: user.username,
                role: user.role,
                hotel_id: user.hotel_id
            },
            config.auth.jwtSecret,
            { expiresIn: config.auth.jwtExpiresIn }
        );

        return success(res, { token }, "Login successful");
    } catch (err) {
        console.error("Login error:", err);
        return error(res, "Unable to login");
    }
}

module.exports = {
    login
};
