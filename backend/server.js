const express = require("express");
const cors = require("cors");

const db = require("./db");

const roomRoutes =
    require("./routes/roomRoutes");

const customerRoutes =
    require("./routes/customersRoutes");

const bookingRoutes =
    require("./routes/bookingRoutes");

const app = express();

const PORT = 5000;


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(
    cors({
        origin: true,
        credentials: true
    })
);

app.use(express.json());

app.use(
    express.urlencoded({
        extended: true
    })
);


// ==========================================
// API ROUTES
// ==========================================

// ROOMS
app.use(
    "/api/rooms",
    roomRoutes
);


// CUSTOMERS / GUESTS
app.use(
    "/api/customers",
    customerRoutes
);


// BOOKINGS
app.use(
    "/api/bookings",
    bookingRoutes
);


// ==========================================
// HOME
// ==========================================

app.get("/", (req, res) => {

    res.json({
        success: true,
        message:
            "Hotel Management System Backend is running!",
        port: PORT
    });

});


// ==========================================
// 404
// ==========================================

app.use((req, res) => {

    res.status(404).json({
        success: false,
        message: "API route not found"
    });

});


// ==========================================
// ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {

    console.error(
        "Server error:",
        err
    );

    res.status(500).json({
        success: false,
        message:
            "Internal server error"
    });

});


// ==========================================
// START SERVER
// ==========================================

async function startServer() {

    try {

        await db.query("SELECT 1");

        console.log(
            "Database connected successfully!"
        );


        app.listen(
            PORT,
            () => {

                console.log(
                    `Server running on http://localhost:${PORT}`
                );

            }
        );

    } catch (err) {

        console.error(
            "Database connection failed:",
            err
        );

        process.exit(1);
    }

}


startServer();