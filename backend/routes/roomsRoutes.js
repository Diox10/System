const express = require("express");
const { body, param, query } = require("express-validator");
const validateRequest = require("../middleware/validateRequest");
const { authenticate, authorize } = require("../middleware/auth");
const {
    getRooms,
    getRoomById,
    createRoom,
    updateRoom,
    deleteRoom
} = require("../controllers/roomsController");

const router = express.Router();

router.use(authenticate);

router.get(
    "/",
    [
        query("status").optional().isString(),
        query("type").optional().isInt({ min: 1 }),
        query("search").optional().isString(),
        query("sort").optional().isString(),
        query("order").optional().isIn(["ASC", "DESC"]),
        query("page").optional().isInt({ min: 1 }),
        query("limit").optional().isInt({ min: 1, max: 100 })
    ],
    validateRequest,
    getRooms
);

router.get(
    "/:id",
    [param("id").isInt({ min: 1 })],
    validateRequest,
    getRoomById
);

router.post(
    "/",
    authorize(["super_admin", "hotel_admin", "manager"]),
    [
        body("room_number").notEmpty().withMessage("Room number is required"),
        body("room_type_id").isInt({ min: 1 }).withMessage("Room type is required"),
        body("status").isIn(["available","occupied","maintenance","cleaning"]).withMessage("Invalid room status"),
        body("floor").optional().isInt({ min: 0 }).withMessage("Floor must be a number")
    ],
    validateRequest,
    createRoom
);

router.put(
    "/:id",
    authorize(["super_admin", "hotel_admin", "manager"]),
    [
        param("id").isInt({ min: 1 }),
        body("room_number").notEmpty().withMessage("Room number is required"),
        body("room_type_id").isInt({ min: 1 }).withMessage("Room type is required"),
        body("status").isIn(["available","occupied","maintenance","cleaning"]).withMessage("Invalid room status"),
        body("floor").optional().isInt({ min: 0 }).withMessage("Floor must be a number")
    ],
    validateRequest,
    updateRoom
);

router.delete(
    "/:id",
    authorize(["super_admin", "hotel_admin"]),
    [param("id").isInt({ min: 1 })],
    validateRequest,
    deleteRoom
);

module.exports = router;
