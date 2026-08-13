const db = require("../db");
const { success, error } = require("../utils/response");
const { getPagination, getPagingData } = require("../utils/pagination");

async function getRoomTypes(req, res) {
    try {
        const { name, sort = "created_at", order = "DESC" } = req.query;
        const { page, limit, offset } = getPagination(req);
        const conditions = [req.user.hotel_id];
        let where = "WHERE hotel_id = ?";

        if (name) {
            where += " AND name LIKE ?";
            conditions.push(`%${name}%`);
        }

        const [countResult] = await db.query(
            `SELECT COUNT(*) AS total FROM room_types ${where}`,
            conditions
        );

        const [rows] = await db.query(
            `SELECT * FROM room_types ${where} ORDER BY ${sort} ${order} LIMIT ? OFFSET ?`,
            [...conditions, limit, offset]
        );

        return success(res, getPagingData(rows, countResult[0].total, page, limit));
    } catch (err) {
        console.error("Get room types error:", err);
        return error(res, "Failed to fetch room types");
    }
}

async function getRoomTypeById(req, res) {
    try {
        const { id } = req.params;
        const [rows] = await db.query(
            "SELECT * FROM room_types WHERE id = ? AND hotel_id = ?",
            [id, req.user.hotel_id]
        );

        if (!rows.length) {
            return error(res, "Room type not found", 404);
        }

        return success(res, rows[0]);
    } catch (err) {
        console.error("Get room type error:", err);
        return error(res, "Failed to fetch room type");
    }
}

async function createRoomType(req, res) {
    try {
        const { name, description, price, capacity } = req.body;
        const [result] = await db.query(
            "INSERT INTO room_types (hotel_id, name, description, price, capacity) VALUES (?, ?, ?, ?, ?)",
            [req.user.hotel_id, name, description || null, price, capacity]
        );

        return success(res, { id: result.insertId }, "Room type created", 201);
    } catch (err) {
        console.error("Create room type error:", err);
        return error(res, "Failed to create room type");
    }
}

async function updateRoomType(req, res) {
    try {
        const { id } = req.params;
        const { name, description, price, capacity } = req.body;

        const [result] = await db.query(
            "UPDATE room_types SET name = ?, description = ?, price = ?, capacity = ? WHERE id = ? AND hotel_id = ?",
            [name, description || null, price, capacity, id, req.user.hotel_id]
        );

        if (result.affectedRows === 0) {
            return error(res, "Room type not found", 404);
        }

        return success(res, null, "Room type updated");
    } catch (err) {
        console.error("Update room type error:", err);
        return error(res, "Failed to update room type");
    }
}

async function deleteRoomType(req, res) {
    try {
        const { id } = req.params;
        const [countRows] = await db.query(
            "SELECT COUNT(*) AS total FROM rooms WHERE room_type_id = ?",
            [id]
        );

        
        if (countRows[0].total > 0) {
            return error(res, "Cannot delete room type while rooms still use it", 400);
        }

        const [result] = await db.query(
            "DELETE FROM room_types WHERE id = ? AND hotel_id = ?",
            [id, req.user.hotel_id]
        );

        if (result.affectedRows === 0) {
            return error(res, "Room type not found", 404);
        }

        return success(res, null, "Room type deleted");
    } catch (err) {
        console.error("Delete room type error:", err);
        return error(res, "Failed to delete room type");
    }
}

module.exports = {
    getRoomTypes,
    getRoomTypeById,
    createRoomType,
    updateRoomType,
    deleteRoomType
};
