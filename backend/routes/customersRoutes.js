const express = require("express");
const {
    body,
    param,
    query
} = require("express-validator");

const validateRequest =
    require("../middleware/validateRequest");

const {
    authenticate,
    authorize
} = require("../middleware/auth");

const {
    getCustomers,
    getCustomerById,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    getCustomerStatistics
} = require("../controllers/customersController");

const router = express.Router();


// ==========================================
// AUTHENTICATION
// ==========================================

router.use(authenticate);


// ==========================================
// CUSTOMER STATISTICS
// IMPORTANT: This must come BEFORE /:id
// ==========================================

router.get(
    "/statistics",
    getCustomerStatistics
);


// ==========================================
// GET CUSTOMERS
// ==========================================

router.get(
    "/",
    [
        query("search")
            .optional()
            .isString()
            .withMessage("Search must be text"),

        query("status")
            .optional()
            .isIn([
                "active",
                "reserved",
                "completed",
                "cancelled"
            ])
            .withMessage("Invalid customer status"),

        query("sort")
            .optional()
            .isString(),

        query("order")
            .optional()
            .isIn(["ASC", "DESC"]),

        query("page")
            .optional()
            .isInt({ min: 1 }),

        query("limit")
            .optional()
            .isInt({
                min: 1,
                max: 100
            })
    ],
    validateRequest,
    getCustomers
);


// ==========================================
// GET CUSTOMER BY ID
// ==========================================

router.get(
    "/:id",
    [
        param("id")
            .isInt({ min: 1 })
            .withMessage("Invalid customer ID")
    ],
    validateRequest,
    getCustomerById
);


// ==========================================
// CREATE CUSTOMER
// ==========================================

router.post(
    "/",
    authorize([
        "super_admin",
        "hotel_admin",
        "manager",
        "receptionist"
    ]),
    [
        body("first_name")
            .trim()
            .notEmpty()
            .withMessage("First name is required"),

        body("last_name")
            .trim()
            .notEmpty()
            .withMessage("Last name is required"),

        body("phone")
            .trim()
            .notEmpty()
            .withMessage("Phone is required"),

        body("email")
            .optional({
                values: "falsy"
            })
            .isEmail()
            .withMessage("Invalid email"),

        body("gender")
            .optional({
                values: "falsy"
            })
            .isIn([
                "Male",
                "Female",
                "Other"
            ])
            .withMessage("Invalid gender"),

        body("status")
            .optional({
                values: "falsy"
            })
            .isIn([
                "active",
                "reserved",
                "completed",
                "cancelled"
            ])
            .withMessage("Invalid status")
    ],
    validateRequest,
    createCustomer
);


// ==========================================
// UPDATE CUSTOMER
// ==========================================

router.put(
    "/:id",
    authorize([
        "super_admin",
        "hotel_admin",
        "manager",
        "receptionist"
    ]),
    [
        param("id")
            .isInt({ min: 1 })
            .withMessage("Invalid customer ID"),

        body("first_name")
            .trim()
            .notEmpty()
            .withMessage("First name is required"),

        body("last_name")
            .trim()
            .notEmpty()
            .withMessage("Last name is required"),

        body("phone")
            .trim()
            .notEmpty()
            .withMessage("Phone is required"),

        body("email")
            .optional({
                values: "falsy"
            })
            .isEmail()
            .withMessage("Invalid email"),

        body("gender")
            .optional({
                values: "falsy"
            })
            .isIn([
                "Male",
                "Female",
                "Other"
            ])
            .withMessage("Invalid gender"),

        body("status")
            .optional({
                values: "falsy"
            })
            .isIn([
                "active",
                "reserved",
                "completed",
                "cancelled"
            ])
            .withMessage("Invalid status")
    ],
    validateRequest,
    updateCustomer
);


// ==========================================
// DELETE CUSTOMER
// ==========================================

router.delete(
    "/:id",
    authorize([
        "super_admin",
        "hotel_admin"
    ]),
    [
        param("id")
            .isInt({ min: 1 })
            .withMessage("Invalid customer ID")
    ],
    validateRequest,
    deleteCustomer
);


module.exports = router;