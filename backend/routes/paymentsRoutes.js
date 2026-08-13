const express = require("express");
const { body, param, query } = require("express-validator");
const validateRequest = require("../middleware/validateRequest");
const { authenticate, authorize } = require("../middleware/auth");
const {
    getPayments,
    getPaymentById,
    createPayment,
    updatePayment,
    deletePayment
} = require("../controllers/paymentsController");

const router = express.Router();
router.use(authenticate);

router.get(
    "/",
    [
        query("search").optional().isString(),
        query("status").optional().isString(),
        query("method").optional().isString(),
        query("sort").optional().isString(),
        query("order").optional().isIn(["ASC", "DESC"]),
        query("page").optional().isInt({ min: 1 }),
        query("limit").optional().isInt({ min: 1, max: 100 })
    ],
    validateRequest,
    getPayments
);

router.get(
    "/:id",
    [param("id").isInt({ min: 1 })],
    validateRequest,
    getPaymentById
);

router.post(
    "/",
    authorize(["super_admin", "hotel_admin", "manager", "accountant"]),
    [
        body("booking_id").isInt({ min: 1 }).withMessage("Booking is required"),
        body("amount").isDecimal({ decimal_digits: "0,2" }).withMessage("Valid amount is required"),
        body("payment_method").isIn(["cash", "card", "mobile_money", "bank_transfer"]).withMessage("Invalid payment method")
    ],
    validateRequest,
    createPayment
);

router.put(
    "/:id",
    authorize(["super_admin", "hotel_admin", "manager", "accountant"]),
    [
        param("id").isInt({ min: 1 }),
        body("amount").isDecimal({ decimal_digits: "0,2" }).withMessage("Valid amount is required"),
        body("payment_method").isIn(["cash", "card", "mobile_money", "bank_transfer"]).withMessage("Invalid payment method")
    ],
    validateRequest,
    updatePayment
);

router.delete(
    "/:id",
    authorize(["super_admin", "hotel_admin"]),
    [param("id").isInt({ min: 1 })],
    validateRequest,
    deletePayment
);

module.exports = router;
