const db = require("../db");
const { success, error } = require("../utils/response");
const { getPagination, getPagingData } = require("../utils/pagination");

async function getPayments(req, res) {
    try {
        const { search, status, method, sort = "payments.created_at", order = "DESC" } = req.query;
        const { page, limit, offset } = getPagination(req);
        const conditions = [req.user.hotel_id];
        let where = "WHERE payments.hotel_id = ?";

        if (status) {
            where += " AND payments.payment_status = ?";
            conditions.push(status);
        }

        if (method) {
            where += " AND payments.payment_method = ?";
            conditions.push(method);
        }

        if (search) {
            where += " AND (payments.transaction_reference LIKE ? OR bookings.id LIKE ? OR guests.first_name LIKE ? OR guests.last_name LIKE ? OR guests.email LIKE ? )";
            conditions.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
        }

        const [countResult] = await db.query(
            `SELECT COUNT(*) AS total FROM payments JOIN bookings ON payments.booking_id = bookings.id JOIN guests ON bookings.guest_id = guests.id ${where}`,
            conditions
        );

        const [rows] = await db.query(
            `SELECT payments.id, payments.booking_id, payments.amount, payments.payment_method, payments.payment_status, payments.transaction_reference, payments.paid_at, payments.created_at, guests.first_name AS guest_first_name, guests.last_name AS guest_last_name FROM payments JOIN bookings ON payments.booking_id = bookings.id JOIN guests ON bookings.guest_id = guests.id ${where} ORDER BY ${sort} ${order} LIMIT ? OFFSET ?`,
            [...conditions, limit, offset]
        );

        const payments = rows.map(payment => ({
            ...payment,
            guest_name: `${payment.guest_first_name} ${payment.guest_last_name}`
        }));

        return success(res, getPagingData(payments, countResult[0].total, page, limit));
    } catch (err) {
        console.error("Get payments error:", err);
        return error(res, "Failed to fetch payments");
    }
}

async function getPaymentById(req, res) {
    try {
        const { id } = req.params;
        const [rows] = await db.query(
            `SELECT payments.id, payments.booking_id, payments.amount, payments.payment_method, payments.payment_status, payments.transaction_reference, payments.paid_at, payments.created_at, guests.first_name AS guest_first_name, guests.last_name AS guest_last_name FROM payments JOIN bookings ON payments.booking_id = bookings.id JOIN guests ON bookings.guest_id = guests.id WHERE payments.id = ? AND payments.hotel_id = ?`,
            [id, req.user.hotel_id]
        );

        if (!rows.length) {
            return error(res, "Payment not found", 404);
        }

        const payment = rows[0];
        payment.guest_name = `${payment.guest_first_name} ${payment.guest_last_name}`;

        return success(res, payment);
    } catch (err) {
        console.error("Get payment error:", err);
        return error(res, "Failed to fetch payment");
    }
}

async function createPayment(req, res) {
    try {
        const { booking_id, amount, payment_method, payment_status, transaction_reference, paid_at } = req.body;

        const [bookingRows] = await db.query(
            "SELECT id FROM bookings WHERE id = ? AND hotel_id = ?",
            [booking_id, req.user.hotel_id]
        );

        if (!bookingRows.length) {
            return error(res, "Booking not found", 400);
        }

        const [result] = await db.query(
            "INSERT INTO payments (hotel_id, booking_id, amount, payment_method, payment_status, transaction_reference, paid_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [req.user.hotel_id, booking_id, amount, payment_method, payment_status || "pending", transaction_reference || null, paid_at || null]
        );

        return success(res, { id: result.insertId }, "Payment recorded", 201);
    } catch (err) {
        console.error("Create payment error:", err);
        return error(res, "Failed to record payment");
    }
}

async function updatePayment(req, res) {
    try {
        const { id } = req.params;
        const { amount, payment_method, payment_status, transaction_reference, paid_at } = req.body;

        const [result] = await db.query(
            "UPDATE payments SET amount = ?, payment_method = ?, payment_status = ?, transaction_reference = ?, paid_at = ? WHERE id = ? AND hotel_id = ?",
            [amount, payment_method, payment_status || "pending", transaction_reference || null, paid_at || null, id, req.user.hotel_id]
        );

        if (result.affectedRows === 0) {
            return error(res, "Payment not found", 404);
        }

        return success(res, null, "Payment updated");
    } catch (err) {
        console.error("Update payment error:", err);
        return error(res, "Failed to update payment");
    }
}

async function deletePayment(req, res) {
    try {
        const { id } = req.params;
        const [result] = await db.query(
            "DELETE FROM payments WHERE id = ? AND hotel_id = ?",
            [id, req.user.hotel_id]
        );

        if (result.affectedRows === 0) {
            return error(res, "Payment not found", 404);
        }

        return success(res, null, "Payment deleted");
    } catch (err) {
        console.error("Delete payment error:", err);
        return error(res, "Failed to delete payment");
    }
}

module.exports = {
    getPayments,
    getPaymentById,
    createPayment,
    updatePayment,
    deletePayment
};
