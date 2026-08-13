const db = require("../db");
const { success, error } = require("../utils/response");
const { getPagination, getPagingData } = require("../utils/pagination");

async function getRooms(req, res) {
    try {
        const { status, type, search, sort = "rooms.id", order = "DESC" } = req.query;
        const { page, limit, offset } = getPagination(req);
        const conditions = [req.user.hotel_id];
        let where = "WHERE rooms.hotel_id = ?";

        if (status) {
            where += " AND rooms.status = ?";
            conditions.push(status);
        }

        if (type) {
            where += " AND rooms.room_type_id = ?";
            conditions.push(type);
        }

        if (search) {
            where += " AND (rooms.room_number LIKE ? OR room_types.name LIKE ? OR rooms.status LIKE ?)";
            conditions.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }

        const [countResult] = await db.query(
            `SELECT COUNT(*) AS total FROM rooms INNER JOIN room_types ON rooms.room_type_id = room_types.id ${where}`,
            conditions
        );

        const [rows] = await db.query(
            `SELECT rooms.id, rooms.room_number, rooms.room_type_id, room_types.name AS room_type, room_types.price, room_types.capacity, rooms.status, rooms.floor, rooms.created_at FROM rooms INNER JOIN room_types ON rooms.room_type_id = room_types.id ${where} ORDER BY ${sort} ${order} LIMIT ? OFFSET ?`,
            [...conditions, limit, offset]
        );

        return success(res, getPagingData(rows, countResult[0].total, page, limit));
    } catch (err) {
        console.error("Get rooms error:", err);
        return error(res, "Failed to fetch rooms");
    }
}

async function getRoomById(req, res) {
    try {
        const { id } = req.params;
        const [rows] = await db.query(
            `SELECT rooms.id, rooms.room_number, rooms.room_type_id, room_types.name AS room_type, room_types.price, room_types.capacity, rooms.status, rooms.floor, rooms.created_at FROM rooms INNER JOIN room_types ON rooms.room_type_id = room_types.id WHERE rooms.id = ? AND rooms.hotel_id = ?`,
            [id, req.user.hotel_id]
        );

        if (!rows.length) {
            return error(res, "Room not found", 404);
        }

        return success(res, rows[0]);
    } catch (err) {
        console.error("Get room error:", err);
        return error(res, "Failed to fetch room");
    }
}

async function createRoom(req, res) {
    try {
        const { room_number, room_type_id, status, floor } = req.body;

        const [typeRows] = await db.query(
            "SELECT id FROM room_types WHERE id = ? AND hotel_id = ?",
            [room_type_id, req.user.hotel_id]
        );

        if (!typeRows.length) {
            return error(res, "Room type not found", 400);
        }

        const [result] = await db.query(
            "INSERT INTO rooms (hotel_id, room_number, room_type_id, status, floor) VALUES (?, ?, ?, ?, ?)",
            [req.user.hotel_id, room_number, room_type_id, status, floor || null]
        );

        return success(res, { id: result.insertId }, "Room created", 201);
    } catch (err) {
        console.error("Create room error:", err);
        if (err.code === "ER_DUP_ENTRY") {
            return error(res, "Room number already exists", 400);
        }
        return error(res, "Failed to create room");
    }
}

async function updateRoom(req, res) {
    try {
        const { id } = req.params;
        const { room_number, room_type_id, status, floor } = req.body;

        const [typeRows] = await db.query(
            "SELECT id FROM room_types WHERE id = ? AND hotel_id = ?",
            [room_type_id, req.user.hotel_id]
        );

        if (!typeRows.length) {
            return error(res, "Room type not found", 400);
        }

        const [result] = await db.query(
            "UPDATE rooms SET room_number = ?, room_type_id = ?, status = ?, floor = ? WHERE id = ? AND hotel_id = ?",
            [room_number, room_type_id, status, floor || null, id, req.user.hotel_id]
        );

        if (result.affectedRows === 0) {
            return error(res, "Room not found", 404);
        }

        return success(res, null, "Room updated");
    } catch (err) {
        console.error("Update room error:", err);
        if (err.code === "ER_DUP_ENTRY") {
            return error(res, "Room number already exists", 400);
        }
        return error(res, "Failed to update room");
    }
}

async function deleteRoom(req, res) {
    try {
        const { id } = req.params;
        const [result] = await db.query(
            "DELETE FROM rooms WHERE id = ? AND hotel_id = ?",
            [id, req.user.hotel_id]
        );

        if (result.affectedRows === 0) {
            return error(res, "Room not found", 404);
        }

        return success(res, null, "Room deleted");
    } catch (err) {
        console.error("Delete room error:", err);
        return error(res, "Failed to delete room");
    }
}

module.exports = {
    getRooms,
    getRoomById,
    createRoom,
    updateRoom,
    deleteRoom
};
