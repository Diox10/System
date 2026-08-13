const express = require("express");
const { body, param, query } = require("express-validator");
const validateRequest = require("../middleware/validateRequest");
const { authenticate, authorize } = require("../middleware/auth");
const {
    getRoomTypes,
    getRoomTypeById,
    createRoomType,
    updateRoomType,
    deleteRoomType
} = require("../controllers/roomTypesController");

const router = express.Router();

router.use(authenticate);

router.get(
    "/",
    [
        query("name").optional().isString(),
        query("sort").optional().isString(),
        query("order").optional().isIn(["ASC", "DESC"]),
        query("page").optional().isInt({ min: 1 }),
        query("limit").optional().isInt({ min: 1, max: 100 })
    ],
    validateRequest,
    getRoomTypes
);

router.get(
    "/:id",
    [param("id").isInt({ min: 1 })],
    validateRequest,
    getRoomTypeById
);

router.post(
    "/",
    authorize(["super_admin", "hotel_admin", "manager"]),
    [
        body("name").notEmpty().withMessage("Name is required"),
        body("price").isDecimal({ decimal_digits: "0,2" }).withMessage("Price must be a valid decimal"),
        body("capacity").isInt({ min: 1 }).withMessage("Capacity must be a positive integer")
    ],
    validateRequest,
    createRoomType
);

router.put(
    "/:id",
    authorize(["super_admin", "hotel_admin", "manager"]),
    [
        param("id").isInt({ min: 1 }),
        body("name").notEmpty().withMessage("Name is required"),
        body("price").isDecimal({ decimal_digits: "0,2" }).withMessage("Price must be a valid decimal"),
        body("capacity").isInt({ min: 1 }).withMessage("Capacity must be a positive integer")
    ],
    validateRequest,
    updateRoomType
);

router.delete(
    "/:id",
    authorize(["super_admin", "hotel_admin"]),
    [param("id").isInt({ min: 1 })],
    validateRequest,
    deleteRoomType
);

module.exports = router;
