const db = require("../db");
const { success, error } = require("../utils/response");
const { getPagination, getPagingData } = require("../utils/pagination");

// =====================================================
// GET ALL CUSTOMERS
// GET /api/customers
// =====================================================
async function getCustomers(req, res) {
    try {
        const {
            search = "",
            status = "",
            sort = "created_at",
            order = "DESC"
        } = req.query;

        const { page, limit, offset } = getPagination(req);

        const hotelId = req.user?.hotel_id || 1;

        const allowedSortColumns = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone",
            "created_at",
            "status",
            "gender",
            "nationality"
        ];

        const safeSort = allowedSortColumns.includes(sort)
            ? sort
            : "created_at";

        const safeOrder = order === "ASC" ? "ASC" : "DESC";

        let where = "WHERE hotel_id = ?";
        const params = [hotelId];

        if (status) {
            where += " AND status = ?";
            params.push(status);
        }

        if (search) {
            where += `
                AND (
                    first_name LIKE ?
                    OR last_name LIKE ?
                    OR email LIKE ?
                    OR phone LIKE ?
                    OR id_number LIKE ?
                    OR nationality LIKE ?
                )
            `;

            const value = `%${search}%`;

            params.push(
                value,
                value,
                value,
                value,
                value,
                value
            );
        }

        const [countRows] = await db.query(
            `SELECT COUNT(*) AS total
             FROM guests
             ${where}`,
            params
        );

        const total = Number(countRows[0].total || 0);

        const [rows] = await db.query(
            `SELECT
                id,
                first_name,
                last_name,
                email,
                phone,
                address,
                id_number,
                created_at,
                hotel_id,
                status,
                gender,
                nationality
             FROM guests
             ${where}
             ORDER BY ${safeSort} ${safeOrder}
             LIMIT ? OFFSET ?`,
            [...params, Number(limit), Number(offset)]
        );

        return success(
            res,
            getPagingData(
                rows,
                total,
                page,
                limit
            )
        );

    } catch (err) {
        console.error("Get customers error:", err);

        return error(
            res,
            "Failed to fetch customers",
            500
        );
    }
}


// =====================================================
// GET CUSTOMER BY ID
// GET /api/customers/:id
// =====================================================
async function getCustomerById(req, res) {
    try {
        const { id } = req.params;
        const hotelId = req.user?.hotel_id || 1;

        const [rows] = await db.query(
            `SELECT
                id,
                first_name,
                last_name,
                email,
                phone,
                address,
                id_number,
                created_at,
                hotel_id,
                status,
                gender,
                nationality
             FROM guests
             WHERE id = ?
             AND hotel_id = ?`,
            [id, hotelId]
        );

        if (rows.length === 0) {
            return error(
                res,
                "Customer not found",
                404
            );
        }

        return success(
            res,
            rows[0]
        );

    } catch (err) {
        console.error(
            "Get customer error:",
            err
        );

        return error(
            res,
            "Failed to fetch customer",
            500
        );
    }
}


// =====================================================
// CREATE CUSTOMER
// POST /api/customers
// =====================================================
async function createCustomer(req, res) {
    try {
        const {
            first_name,
            last_name,
            email,
            phone,
            address,
            id_number,
            status,
            gender,
            nationality
        } = req.body;

        const hotelId = req.user?.hotel_id || 1;

        if (!first_name || !last_name || !phone) {
            return error(
                res,
                "First name, last name and phone are required",
                400
            );
        }

        const validStatuses = [
            "active",
            "reserved",
            "completed",
            "cancelled"
        ];

        const customerStatus =
            validStatuses.includes(status)
                ? status
                : "active";

        const validGenders = [
            "Male",
            "Female",
            "Other"
        ];

        const customerGender =
            validGenders.includes(gender)
                ? gender
                : null;

        const [result] = await db.query(
            `INSERT INTO guests
            (
                hotel_id,
                first_name,
                last_name,
                email,
                phone,
                address,
                id_number,
                status,
                gender,
                nationality
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                hotelId,
                first_name.trim(),
                last_name.trim(),
                email?.trim() || null,
                phone.trim(),
                address?.trim() || null,
                id_number?.trim() || null,
                customerStatus,
                customerGender,
                nationality?.trim() || null
            ]
        );

        const [rows] = await db.query(
            `SELECT *
             FROM guests
             WHERE id = ?
             AND hotel_id = ?`,
            [
                result.insertId,
                hotelId
            ]
        );

        return success(
            res,
            rows[0],
            "Customer created successfully",
            201
        );

    } catch (err) {
        console.error(
            "Create customer error:",
            err
        );

        return error(
            res,
            "Failed to create customer",
            500
        );
    }
}


// =====================================================
// UPDATE CUSTOMER
// PUT /api/customers/:id
// =====================================================
async function updateCustomer(req, res) {
    try {
        const { id } = req.params;

        const {
            first_name,
            last_name,
            email,
            phone,
            address,
            id_number,
            status,
            gender,
            nationality
        } = req.body;

        const hotelId = req.user?.hotel_id || 1;

        if (!first_name || !last_name || !phone) {
            return error(
                res,
                "First name, last name and phone are required",
                400
            );
        }

        const validStatuses = [
            "active",
            "reserved",
            "completed",
            "cancelled"
        ];

        const customerStatus =
            validStatuses.includes(status)
                ? status
                : "active";

        const validGenders = [
            "Male",
            "Female",
            "Other"
        ];

        const customerGender =
            validGenders.includes(gender)
                ? gender
                : null;

        const [result] = await db.query(
            `UPDATE guests
             SET
                first_name = ?,
                last_name = ?,
                email = ?,
                phone = ?,
                address = ?,
                id_number = ?,
                status = ?,
                gender = ?,
                nationality = ?
             WHERE id = ?
             AND hotel_id = ?`,
            [
                first_name.trim(),
                last_name.trim(),
                email?.trim() || null,
                phone.trim(),
                address?.trim() || null,
                id_number?.trim() || null,
                customerStatus,
                customerGender,
                nationality?.trim() || null,
                id,
                hotelId
            ]
        );

        if (result.affectedRows === 0) {
            return error(
                res,
                "Customer not found",
                404
            );
        }

        const [rows] = await db.query(
            `SELECT *
             FROM guests
             WHERE id = ?
             AND hotel_id = ?`,
            [
                id,
                hotelId
            ]
        );

        return success(
            res,
            rows[0],
            "Customer updated successfully"
        );

    } catch (err) {
        console.error(
            "Update customer error:",
            err
        );

        return error(
            res,
            "Failed to update customer",
            500
        );
    }
}


// =====================================================
// DELETE CUSTOMER
// DELETE /api/customers/:id
// =====================================================
async function deleteCustomer(req, res) {
    try {
        const { id } = req.params;
        const hotelId = req.user?.hotel_id || 1;

        // Check bookings first
        const [bookingRows] = await db.query(
            `SELECT COUNT(*) AS total
             FROM bookings
             WHERE guest_id = ?
             AND hotel_id = ?`,
            [
                id,
                hotelId
            ]
        );

        if (Number(bookingRows[0].total) > 0) {
            return error(
                res,
                "Cannot delete customer with existing bookings",
                400
            );
        }

        const [result] = await db.query(
            `DELETE FROM guests
             WHERE id = ?
             AND hotel_id = ?`,
            [
                id,
                hotelId
            ]
        );

        if (result.affectedRows === 0) {
            return error(
                res,
                "Customer not found",
                404
            );
        }

        return success(
            res,
            null,
            "Customer deleted successfully"
        );

    } catch (err) {
        console.error(
            "Delete customer error:",
            err
        );

        return error(
            res,
            "Failed to delete customer",
            500
        );
    }
}


module.exports = {
    getCustomers,
    getCustomerById,
    createCustomer,
    updateCustomer,
    deleteCustomer
};
