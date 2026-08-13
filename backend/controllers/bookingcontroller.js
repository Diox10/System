const db = require("../db");

/*
========================================================
BOOKING CONTROLLER
HotelPro / Hotel Management System
========================================================
*/


// ======================================================
// GET ALL BOOKINGS
// GET /api/bookings
// ======================================================

const getBookings = async (req, res) => {
    try {

        const sql = `
            SELECT
                b.id,
                b.guest_id,
                b.room_id,
                b.check_in,
                b.check_out,
                b.adults,
                b.children,
                b.status,
                b.total_amount,

                g.first_name AS guest_first_name,
                g.last_name AS guest_last_name,
                g.phone AS guest_phone,
                g.email AS guest_email,

                r.room_number,
                r.floor,
                r.status AS room_status,

                rt.id AS room_type_id,
                rt.name AS room_type,
                rt.price AS room_price,
                rt.capacity AS room_capacity

            FROM bookings b

            LEFT JOIN guests g
                ON b.guest_id = g.id

            LEFT JOIN rooms r
                ON b.room_id = r.id

            LEFT JOIN room_types rt
                ON r.room_type_id = rt.id

            ORDER BY b.id DESC
        `;

        const [rows] = await db.promise().query(sql);

        const bookings = rows.map(booking => {

            const checkIn = new Date(booking.check_in);
            const checkOut = new Date(booking.check_out);

            const difference =
                checkOut.getTime() - checkIn.getTime();

            const nights = Math.max(
                0,
                Math.ceil(
                    difference /
                    (1000 * 60 * 60 * 24)
                )
            );

            const guestName = [
                booking.guest_first_name,
                booking.guest_last_name
            ]
                .filter(Boolean)
                .join(" ");

            return {
                id: booking.id,

                guest_id: booking.guest_id,

                guest_name:
                    guestName || "Unknown Guest",

                guest_first_name:
                    booking.guest_first_name || "",

                guest_last_name:
                    booking.guest_last_name || "",

                guest_phone:
                    booking.guest_phone || "",

                guest_email:
                    booking.guest_email || "",

                room_id:
                    booking.room_id,

                room_number:
                    booking.room_number || "",

                room_floor:
                    booking.floor ?? "",

                room_status:
                    booking.room_status || "",

                room_type_id:
                    booking.room_type_id,

                room_type:
                    booking.room_type || "",

                room_price:
                    Number(booking.room_price || 0),

                room_capacity:
                    booking.room_capacity || 0,

                check_in:
                    booking.check_in,

                check_out:
                    booking.check_out,

                adults:
                    booking.adults,

                children:
                    booking.children,

                nights,

                total_amount:
                    Number(booking.total_amount || 0),

                status:
                    booking.status
            };
        });

        res.status(200).json({
            success: true,
            data: bookings
        });

    } catch (error) {

        console.error(
            "GET BOOKINGS ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Failed to load bookings",
            error: error.message
        });
    }
};


// ======================================================
// GET SINGLE BOOKING
// GET /api/bookings/:id
// ======================================================

const getBookingById = async (req, res) => {

    try {

        const { id } = req.params;

        const sql = `
            SELECT
                b.id,
                b.guest_id,
                b.room_id,
                b.check_in,
                b.check_out,
                b.adults,
                b.children,
                b.status,
                b.total_amount,

                g.first_name AS guest_first_name,
                g.last_name AS guest_last_name,
                g.phone AS guest_phone,
                g.email AS guest_email,

                r.room_number,
                r.floor,

                rt.id AS room_type_id,
                rt.name AS room_type,
                rt.price AS room_price,
                rt.capacity AS room_capacity

            FROM bookings b

            LEFT JOIN guests g
                ON b.guest_id = g.id

            LEFT JOIN rooms r
                ON b.room_id = r.id

            LEFT JOIN room_types rt
                ON r.room_type_id = rt.id

            WHERE b.id = ?
            LIMIT 1
        `;

        const [rows] =
            await db.promise().query(
                sql,
                [id]
            );

        if (rows.length === 0) {

            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        const booking = rows[0];

        const checkIn =
            new Date(booking.check_in);

        const checkOut =
            new Date(booking.check_out);

        const nights = Math.max(
            0,
            Math.ceil(
                (
                    checkOut.getTime() -
                    checkIn.getTime()
                ) /
                (1000 * 60 * 60 * 24)
            )
        );

        const guestName = [
            booking.guest_first_name,
            booking.guest_last_name
        ]
            .filter(Boolean)
            .join(" ");

        res.status(200).json({

            success: true,

            data: {
                id: booking.id,

                guest_id: booking.guest_id,

                guest_name:
                    guestName || "Unknown Guest",

                guest_first_name:
                    booking.guest_first_name || "",

                guest_last_name:
                    booking.guest_last_name || "",

                guest_phone:
                    booking.guest_phone || "",

                guest_email:
                    booking.guest_email || "",

                room_id:
                    booking.room_id,

                room_number:
                    booking.room_number || "",

                floor:
                    booking.floor ?? "",

                room_type:
                    booking.room_type || "",

                room_price:
                    Number(
                        booking.room_price || 0
                    ),

                room_capacity:
                    booking.room_capacity || 0,

                check_in:
                    booking.check_in,

                check_out:
                    booking.check_out,

                adults:
                    booking.adults,

                children:
                    booking.children,

                nights,

                total_amount:
                    Number(
                        booking.total_amount || 0
                    ),

                status:
                    booking.status
            }

        });

    } catch (error) {

        console.error(
            "GET BOOKING ERROR:",
            error
        );

        res.status(500).json({
            success: false,
            message: "Failed to load booking",
            error: error.message
        });
    }
};


// ======================================================
// CREATE BOOKING
// POST /api/bookings
// ======================================================

const createBooking = async (req, res) => {

    const connection =
        await db.promise().getConnection();

    try {

        const {
            guest_id,
            room_id,
            check_in,
            check_out,
            adults = 1,
            children = 0,
            status = "pending"
        } = req.body;


        // ------------------------------------------------
        // VALIDATION
        // ------------------------------------------------

        if (
            !guest_id ||
            !room_id ||
            !check_in ||
            !check_out
        ) {

            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    "Guest, room, check-in and check-out are required"
            });
        }


        const checkInDate =
            new Date(check_in);

        const checkOutDate =
            new Date(check_out);


        if (
            Number.isNaN(
                checkInDate.getTime()
            ) ||
            Number.isNaN(
                checkOutDate.getTime()
            )
        ) {

            connection.release();

            return res.status(400).json({
                success: false,
                message: "Invalid check-in or check-out date"
            });
        }


        if (
            checkOutDate <= checkInDate
        ) {

            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    "Check-out date must be after check-in date"
            });
        }


        if (
            Number(adults) < 1 ||
            Number(children) < 0
        ) {

            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    "Invalid number of guests"
            });
        }


        // ------------------------------------------------
        // ALLOWED BOOKING STATUSES
        // ------------------------------------------------

        const allowedStatuses = [
            "pending",
            "confirmed",
            "checked_in",
            "checked_out",
            "cancelled"
        ];


        if (
            !allowedStatuses.includes(status)
        ) {

            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    "Invalid booking status"
            });
        }


        // ------------------------------------------------
        // START TRANSACTION
        // ------------------------------------------------

        await connection.beginTransaction();


        // ------------------------------------------------
        // CHECK GUEST
        // ------------------------------------------------

        const [guestRows] =
            await connection.query(
                `
                SELECT id
                FROM guests
                WHERE id = ?
                LIMIT 1
                `,
                [guest_id]
            );


        if (
            guestRows.length === 0
        ) {

            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Guest not found"
            });
        }


        // ------------------------------------------------
        // GET ROOM + CURRENT PRICE
        // ------------------------------------------------

        const [roomRows] =
            await connection.query(
                `
                SELECT
                    r.id,
                    r.room_number,
                    r.status,
                    rt.price,
                    rt.capacity,
                    rt.name AS room_type

                FROM rooms r

                INNER JOIN room_types rt
                    ON r.room_type_id = rt.id

                WHERE r.id = ?

                LIMIT 1

                FOR UPDATE
                `,
                [room_id]
            );


        if (
            roomRows.length === 0
        ) {

            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Room not found"
            });
        }


        const room =
            roomRows[0];


        // ------------------------------------------------
        // ROOM CAPACITY
        // ------------------------------------------------

        const totalGuests =
            Number(adults) +
            Number(children);


        if (
            room.capacity &&
            totalGuests > Number(room.capacity)
        ) {

            await connection.rollback();
            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    `Room capacity is ${room.capacity} guests`
            });
        }


        // ------------------------------------------------
        // MAINTENANCE ROOM
        // ------------------------------------------------

        if (
            room.status === "maintenance"
        ) {

            await connection.rollback();
            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    "This room is under maintenance"
            });
        }


        // ------------------------------------------------
        // CHECK OVERLAPPING BOOKINGS
        // ------------------------------------------------

        const [conflicts] =
            await connection.query(
                `
                SELECT id

                FROM bookings

                WHERE room_id = ?

                AND status IN
                (
                    'pending',
                    'confirmed',
                    'checked_in'
                )

                AND check_in < ?

                AND check_out > ?

                LIMIT 1

                FOR UPDATE
                `,
                [
                    room_id,
                    check_out,
                    check_in
                ]
            );


        if (
            conflicts.length > 0
        ) {

            await connection.rollback();
            connection.release();

            return res.status(409).json({
                success: false,
                message:
                    "This room is already booked for the selected dates"
            });
        }


        // ------------------------------------------------
        // CALCULATE NIGHTS
        // ------------------------------------------------

        const millisecondsPerDay =
            1000 * 60 * 60 * 24;


        const nights = Math.ceil(
            (
                checkOutDate.getTime() -
                checkInDate.getTime()
            ) /
            millisecondsPerDay
        );


        // ------------------------------------------------
        // CALCULATE TOTAL
        // ------------------------------------------------

        const roomPrice =
            Number(room.price || 0);


        const totalAmount =
            roomPrice * nights;


        // ------------------------------------------------
        // INSERT BOOKING
        // ------------------------------------------------

        const [result] =
            await connection.query(
                `
                INSERT INTO bookings
                (
                    guest_id,
                    room_id,
                    check_in,
                    check_out,
                    adults,
                    children,
                    status,
                    total_amount
                )

                VALUES
                (
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?
                )
                `,
                [
                    guest_id,
                    room_id,
                    check_in,
                    check_out,
                    Number(adults),
                    Number(children),
                    status,
                    totalAmount
                ]
            );


        // ------------------------------------------------
        // UPDATE ROOM WHEN CHECKED-IN
        // ------------------------------------------------

        if (
            status === "checked_in"
        ) {

            await connection.query(
                `
                UPDATE rooms

                SET status = 'occupied'

                WHERE id = ?
                `,
                [room_id]
            );
        }


        // ------------------------------------------------
        // COMMIT
        // ------------------------------------------------

        await connection.commit();

        connection.release();


        res.status(201).json({

            success: true,

            message:
                "Booking created successfully",

            data: {

                id: result.insertId,

                guest_id,

                room_id,

                check_in,

                check_out,

                adults:
                    Number(adults),

                children:
                    Number(children),

                nights,

                total_amount:
                    totalAmount,

                status

            }

        });

    } catch (error) {

        try {
            await connection.rollback();
        } catch (_) {}

        connection.release();

        console.error(
            "CREATE BOOKING ERROR:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to create booking",

            error:
                error.message

        });
    }
};


// ======================================================
// UPDATE BOOKING
// PUT /api/bookings/:id
// ======================================================

const updateBooking = async (req, res) => {

    const connection =
        await db.promise().getConnection();

    try {

        const { id } =
            req.params;

        const {
            guest_id,
            room_id,
            check_in,
            check_out,
            adults = 1,
            children = 0,
            status = "pending"
        } = req.body;


        // ------------------------------------------------
        // GET EXISTING BOOKING
        // ------------------------------------------------

        const [bookingRows] =
            await connection.query(
                `
                SELECT *
                FROM bookings
                WHERE id = ?
                LIMIT 1
                `,
                [id]
            );


        if (
            bookingRows.length === 0
        ) {

            connection.release();

            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }


        if (
            !guest_id ||
            !room_id ||
            !check_in ||
            !check_out
        ) {

            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    "Guest, room, check-in and check-out are required"
            });
        }


        const checkInDate =
            new Date(check_in);

        const checkOutDate =
            new Date(check_out);


        if (
            checkOutDate <= checkInDate
        ) {

            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    "Check-out date must be after check-in date"
            });
        }


        const allowedStatuses = [
            "pending",
            "confirmed",
            "checked_in",
            "checked_out",
            "cancelled"
        ];


        if (
            !allowedStatuses.includes(status)
        ) {

            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    "Invalid booking status"
            });
        }


        await connection.beginTransaction();


        // ------------------------------------------------
        // CHECK GUEST
        // ------------------------------------------------

        const [guestRows] =
            await connection.query(
                `
                SELECT id
                FROM guests
                WHERE id = ?
                LIMIT 1
                `,
                [guest_id]
            );


        if (
            guestRows.length === 0
        ) {

            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Guest not found"
            });
        }


        // ------------------------------------------------
        // GET ROOM PRICE
        // ------------------------------------------------

        const [roomRows] =
            await connection.query(
                `
                SELECT
                    r.id,
                    r.status,
                    rt.price,
                    rt.capacity

                FROM rooms r

                INNER JOIN room_types rt
                    ON r.room_type_id = rt.id

                WHERE r.id = ?

                LIMIT 1

                FOR UPDATE
                `,
                [room_id]
            );


        if (
            roomRows.length === 0
        ) {

            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Room not found"
            });
        }


        const room =
            roomRows[0];


        const totalGuests =
            Number(adults) +
            Number(children);


        if (
            room.capacity &&
            totalGuests > Number(room.capacity)
        ) {

            await connection.rollback();
            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    `Room capacity is ${room.capacity} guests`
            });
        }


        if (
            room.status === "maintenance"
        ) {

            await connection.rollback();
            connection.release();

            return res.status(400).json({
                success: false,
                message:
                    "This room is under maintenance"
            });
        }


        // ------------------------------------------------
        // CHECK DATE CONFLICT
        // ------------------------------------------------

        const [conflicts] =
            await connection.query(
                `
                SELECT id

                FROM bookings

                WHERE room_id = ?

                AND id != ?

                AND status IN
                (
                    'pending',
                    'confirmed',
                    'checked_in'
                )

                AND check_in < ?

                AND check_out > ?

                LIMIT 1

                FOR UPDATE
                `,
                [
                    room_id,
                    id,
                    check_out,
                    check_in
                ]
            );


        if (
            conflicts.length > 0
        ) {

            await connection.rollback();
            connection.release();

            return res.status(409).json({
                success: false,
                message:
                    "This room is already booked for the selected dates"
            });
        }


        // ------------------------------------------------
        // CALCULATE TOTAL
        // ------------------------------------------------

        const nights = Math.ceil(
            (
                checkOutDate.getTime() -
                checkInDate.getTime()
            ) /
            (1000 * 60 * 60 * 24)
        );


        const totalAmount =
            Number(room.price || 0) *
            nights;


        // ------------------------------------------------
        // UPDATE
        // ------------------------------------------------

        await connection.query(
            `
            UPDATE bookings

            SET
                guest_id = ?,
                room_id = ?,
                check_in = ?,
                check_out = ?,
                adults = ?,
                children = ?,
                status = ?,
                total_amount = ?

            WHERE id = ?
            `,
            [
                guest_id,
                room_id,
                check_in,
                check_out,
                Number(adults),
                Number(children),
                status,
                totalAmount,
                id
            ]
        );


        // ------------------------------------------------
        // ROOM STATUS
        // ------------------------------------------------

        if (
            status === "checked_in"
        ) {

            await connection.query(
                `
                UPDATE rooms

                SET status = 'occupied'

                WHERE id = ?
                `,
                [room_id]
            );

        } else if (
            status === "cancelled" ||
            status === "checked_out"
        ) {

            await connection.query(
                `
                UPDATE rooms

                SET status = 'available'

                WHERE id = ?
                AND status = 'occupied'
                `,
                [room_id]
            );
        }


        await connection.commit();

        connection.release();


        res.status(200).json({

            success: true,

            message:
                "Booking updated successfully",

            data: {

                id: Number(id),

                guest_id,

                room_id,

                check_in,

                check_out,

                adults:
                    Number(adults),

                children:
                    Number(children),

                nights,

                total_amount:
                    totalAmount,

                status

            }

        });

    } catch (error) {

        try {
            await connection.rollback();
        } catch (_) {}

        connection.release();

        console.error(
            "UPDATE BOOKING ERROR:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to update booking",

            error:
                error.message

        });
    }
};


// ======================================================
// CANCEL BOOKING
// DELETE /api/bookings/:id
// ======================================================

const deleteBooking = async (req, res) => {

    const connection =
        await db.promise().getConnection();

    try {

        const { id } =
            req.params;


        await connection.beginTransaction();


        const [rows] =
            await connection.query(
                `
                SELECT
                    room_id,
                    status

                FROM bookings

                WHERE id = ?

                LIMIT 1

                FOR UPDATE
                `,
                [id]
            );


        if (
            rows.length === 0
        ) {

            await connection.rollback();
            connection.release();

            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }


        const booking =
            rows[0];


        // ------------------------------------------------
        // CANCEL BOOKING
        // ------------------------------------------------

        await connection.query(
            `
            UPDATE bookings

            SET status = 'cancelled'

            WHERE id = ?
            `,
            [id]
        );


        // ------------------------------------------------
        // FREE ROOM IF NECESSARY
        // ------------------------------------------------

        if (
            booking.status === "checked_in"
        ) {

            await connection.query(
                `
                UPDATE rooms

                SET status = 'available'

                WHERE id = ?
                `,
                [booking.room_id]
            );
        }


        await connection.commit();

        connection.release();


        res.status(200).json({

            success: true,

            message:
                "Booking cancelled successfully"

        });

    } catch (error) {

        try {
            await connection.rollback();
        } catch (_) {}

        connection.release();

        console.error(
            "CANCEL BOOKING ERROR:",
            error
        );

        res.status(500).json({

            success: false,

            message:
                "Failed to cancel booking",

            error:
                error.message

        });
    }
};


// ======================================================
// EXPORT
// ======================================================

module.exports = {

    getBookings,

    getBookingById,

    createBooking,

    updateBooking,

    deleteBooking

};