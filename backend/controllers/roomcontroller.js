const db = require("../db");

// ==========================================
// GET ALL ROOMS
// GET /api/rooms
// ==========================================
const getRooms = (req, res) => {

    const sql = `
        SELECT
            rooms.id,
            rooms.room_number,
            rooms.room_type_id,
            room_types.name AS room_type,
            room_types.price,
            room_types.capacity,
            rooms.status,
            rooms.floor,
            rooms.created_at
        FROM rooms
        INNER JOIN room_types
            ON rooms.room_type_id = room_types.id
        ORDER BY rooms.id DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.error("Get rooms error:", err);

            return res.status(500).json({
                message: "Failed to fetch rooms",
                error: err.message
            });
        }

        res.status(200).json(results);
    });
};


// ==========================================
// GET ONE ROOM
// GET /api/rooms/:id
// ==========================================
const getRoomById = (req, res) => {

    const { id } = req.params;

    const sql = `
        SELECT
            rooms.id,
            rooms.room_number,
            rooms.room_type_id,
            room_types.name AS room_type,
            room_types.price,
            room_types.capacity,
            rooms.status,
            rooms.floor,
            rooms.created_at
        FROM rooms
        INNER JOIN room_types
            ON rooms.room_type_id = room_types.id
        WHERE rooms.id = ?
    `;

    db.query(sql, [id], (err, results) => {

        if (err) {
            console.error("Get room error:", err);

            return res.status(500).json({
                message: "Failed to fetch room",
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.status(200).json(results[0]);
    });
};


// ==========================================
// CREATE ROOM
// POST /api/rooms
// ==========================================
const createRoom = (req, res) => {

    const {
        room_number,
        room_type_id,
        status,
        floor
    } = req.body;

    // Validate required fields
    if (
        !room_number ||
        !room_type_id ||
        !status ||
        floor === undefined ||
        floor === null
    ) {
        return res.status(400).json({
            message:
                "room_number, room_type_id, status and floor are required"
        });
    }

    // ==========================================
    // CHECK IF ROOM TYPE EXISTS
    // ==========================================
    const checkRoomTypeSql = `
        SELECT id, name
        FROM room_types
        WHERE id = ?
    `;

    db.query(
        checkRoomTypeSql,
        [room_type_id],
        (err, roomTypes) => {

            if (err) {
                console.error("Check room type error:", err);

                return res.status(500).json({
                    message: "Failed to check room type",
                    error: err.message
                });
            }

            if (roomTypes.length === 0) {
                return res.status(400).json({
                    message: `Room type with ID ${room_type_id} does not exist`
                });
            }

            // ==========================================
            // INSERT ROOM
            // ==========================================
            const sql = `
                INSERT INTO rooms
                (
                    room_number,
                    room_type_id,
                    status,
                    floor
                )
                VALUES (?, ?, ?, ?)
            `;

            db.query(
                sql,
                [
                    room_number,
                    room_type_id,
                    status,
                    floor
                ],
                (err, result) => {

                    if (err) {
                        console.error("Create room error:", err);

                        return res.status(500).json({
                            message: "Failed to create room",
                            error: err.message
                        });
                    }

                    res.status(201).json({
                        message: "Room created successfully!",
                        roomId: result.insertId,
                        room_type_id: Number(room_type_id)
                    });
                }
            );
        }
    );
};


// ==========================================
// UPDATE ROOM
// PUT /api/rooms/:id
// ==========================================
const updateRoom = (req, res) => {

    const { id } = req.params;

    const {
        room_number,
        room_type_id,
        status,
        floor
    } = req.body;

    // Validate required fields
    if (
        !room_number ||
        !room_type_id ||
        !status ||
        floor === undefined ||
        floor === null
    ) {
        return res.status(400).json({
            message:
                "room_number, room_type_id, status and floor are required"
        });
    }

    // ==========================================
    // CHECK IF ROOM TYPE EXISTS
    // ==========================================
    const checkRoomTypeSql = `
        SELECT id, name
        FROM room_types
        WHERE id = ?
    `;

    db.query(
        checkRoomTypeSql,
        [room_type_id],
        (err, roomTypes) => {

            if (err) {
                console.error("Check room type error:", err);

                return res.status(500).json({
                    message: "Failed to check room type",
                    error: err.message
                });
            }

            if (roomTypes.length === 0) {
                return res.status(400).json({
                    message: `Room type with ID ${room_type_id} does not exist`
                });
            }

            // ==========================================
            // UPDATE ROOM
            // ==========================================
            const sql = `
                UPDATE rooms
                SET
                    room_number = ?,
                    room_type_id = ?,
                    status = ?,
                    floor = ?
                WHERE id = ?
            `;

            db.query(
                sql,
                [
                    room_number,
                    room_type_id,
                    status,
                    floor,
                    id
                ],
                (err, result) => {

                    if (err) {
                        console.error("Update room error:", err);

                        return res.status(500).json({
                            message: "Failed to update room",
                            error: err.message
                        });
                    }

                    if (result.affectedRows === 0) {
                        return res.status(404).json({
                            message: "Room not found"
                        });
                    }

                    res.status(200).json({
                        message: "Room updated successfully!"
                    });
                }
            );
        }
    );
};


// ==========================================
// DELETE ROOM
// DELETE /api/rooms/:id
// ==========================================
const deleteRoom = (req, res) => {

    const { id } = req.params;

    const sql = `
        DELETE FROM rooms
        WHERE id = ?
    `;

    db.query(sql, [id], (err, result) => {

        if (err) {
            console.error("Delete room error:", err);

            return res.status(500).json({
                message: "Failed to delete room",
                error: err.message
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.status(200).json({
            message: "Room deleted successfully!"
        });
    });
};


// ==========================================
// EXPORT
// ==========================================
module.exports = {
    getRooms,
    getRoomById,
    createRoom,
    updateRoom,
    deleteRoom
};