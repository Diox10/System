const express = require("express");

const {
    getBookings,
    getBookingById,
    createBooking,
    updateBooking,
    deleteBooking
} = require("../controllers/bookingController");

const router = express.Router();


// ======================================================
// BOOKING ROUTES
// Base URL: /api/bookings
// ======================================================


// GET ALL BOOKINGS
// GET /api/bookings
router.get("/", getBookings);


// GET ONE BOOKING
// GET /api/bookings/:id
router.get("/:id", getBookingById);


// CREATE BOOKING
// POST /api/bookings
router.post("/", createBooking);


// UPDATE BOOKING
// PUT /api/bookings/:id
router.put("/:id", updateBooking);


// CANCEL BOOKING
// DELETE /api/bookings/:id
router.delete("/:id", deleteBooking);


module.exports = router;