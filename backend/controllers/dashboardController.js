const db = require("../db");
const { success, error } = require("../utils/response");

async function getDashboard(req, res) {
    try {
        const hotelId = req.user.hotel_id;

        const [[roomsCount]] = await db.query(
            "SELECT COUNT(*) AS total_rooms, SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) AS occupied_rooms FROM rooms WHERE hotel_id = ?",
            [hotelId]
        );

        const [[paymentSummary]] = await db.query(
            `SELECT
                COALESCE(SUM(amount), 0) AS total_revenue,
                COALESCE(SUM(CASE WHEN payment_status != 'completed' THEN amount ELSE 0 END), 0) AS pending_amount
            FROM payments
            WHERE hotel_id = ?`,
            [hotelId]
        );

        const [[todayGuests]] = await db.query(
            `SELECT COUNT(*) AS total_guests FROM bookings
            WHERE hotel_id = ?
            AND status IN ('confirmed', 'checked_in')
            AND check_in <= CURDATE()
            AND check_out >= CURDATE()`,
            [hotelId]
        );

        const [[pendingBookings]] = await db.query(
            "SELECT COUNT(*) AS total_pending FROM bookings WHERE hotel_id = ? AND status = 'pending'",
            [hotelId]
        );

        return success(res, {
            total_rooms: roomsCount.total_rooms,
            occupied_rooms: roomsCount.occupied_rooms,
            total_revenue: Number(paymentSummary.total_revenue || 0),
            pending_payments: Number(paymentSummary.pending_amount || 0),
            today_guests: todayGuests.total_guests,
            pending_bookings: pendingBookings.total_pending
        });
    } catch (err) {
        console.error("Dashboard error:", err);
        return error(res, "Failed to load dashboard summary");
    }
}

module.exports = {
    getDashboard
};
