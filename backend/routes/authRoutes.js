const express = require("express");
const { body } = require("express-validator");
const { login } = require("../controllers/authController");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.post(
    "/login",
    [
        body("username").notEmpty().withMessage("Username is required"),
        body("password").notEmpty().withMessage("Password is required")
    ],
    validateRequest,
    login
);

module.exports = router;
