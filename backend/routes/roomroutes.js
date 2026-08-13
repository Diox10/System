const express = require("express");

const router = express.Router();

const {
    getRooms,
    getRoomById,
    createRoom,
    updateRoom,
    deleteRoom
} = require("../controllers/roomController");


// GET ALL ROOMS
router.get("/", getRooms);


// GET ONE ROOM
router.get("/:id", getRoomById);


// CREATE ROOM
router.post("/", createRoom);


// UPDATE ROOM
router.put("/:id", updateRoom);


// DELETE ROOM
router.delete("/:id", deleteRoom);


module.exports = router;