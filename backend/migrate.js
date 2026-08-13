const db = require("./db");

async function columnExists(table, column) {
    const [rows] = await db.query("SHOW COLUMNS FROM ?? LIKE ?", [table, column]);
    return rows.length > 0;
}

async function tableExists(table) {
    const [rows] = await db.query("SHOW TABLES LIKE ?", [table]);
    return rows.length > 0;
}

async function addColumnIfMissing(table, column, definition) {
    if (!(await tableExists(table))) {
        console.log(`Skipping ${column} on missing table ${table}.`);
        return;
    }

    if (!(await columnExists(table, column))) {
        await db.query(`ALTER TABLE ?? ADD COLUMN ${definition}`, [table]);
        console.log(`Added ${column} to ${table}.`);
    }
}

async function modifyColumnIfExists(table, column, definition) {
    if (!(await tableExists(table)) || !(await columnExists(table, column))) {
        return;
    }

    await db.query(`ALTER TABLE ?? MODIFY COLUMN ${definition}`, [table]);
    console.log(`Modified ${column} on ${table}.`);
}

async function runMigration() {
    try {
        console.log("Running schema migration...");

        if (!(await tableExists("hotels"))) {
            await db.query(`
                CREATE TABLE hotels (
                    id INT(11) NOT NULL AUTO_INCREMENT,
                    name VARCHAR(150) NOT NULL,
                    address VARCHAR(255) DEFAULT NULL,
                    timezone VARCHAR(100) DEFAULT 'UTC',
                    currency VARCHAR(10) NOT NULL DEFAULT 'RWF',
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(),
                    PRIMARY KEY (id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
            `);
            console.log("Created hotels table.");
        }

        const [hotelRows] = await db.query("SELECT id FROM hotels ORDER BY id ASC LIMIT 1");
        let hotelId;

        if (hotelRows.length === 0) {
            const [result] = await db.query(
                "INSERT INTO hotels (name, address, timezone, currency) VALUES (?, ?, ?, ?)",
                ["HotelPro Demo Hotel", "Demo address", "Africa/Kigali", "RWF"]
            );
            hotelId = result.insertId;
            console.log("Created default hotel.");
        } else {
            hotelId = hotelRows[0].id;
        }

        const tenantTables = [
            { name: "room_types", type: "int(11)" },
            { name: "rooms", type: "int(11)" },
            { name: "guests", type: "int(11)" },
            { name: "staff", type: "int(11)" },
            { name: "users", type: "int(11)" },
            { name: "services", type: "int(11)" },
            { name: "payments", type: "int(11)" },
            { name: "bookings", type: "int(11)" }
        ];

        for (const table of tenantTables) {
            await addColumnIfMissing(
                table.name,
                "hotel_id",
                `hotel_id ${table.type} NOT NULL DEFAULT ${hotelId}`
            );
        }

        await addColumnIfMissing("users", "email", "email VARCHAR(150) DEFAULT NULL");
        await addColumnIfMissing("users", "status", "status ENUM('active','inactive') NOT NULL DEFAULT 'active'");
        await addColumnIfMissing("users", "role", "role ENUM('super_admin','hotel_admin','manager','receptionist','housekeeping','accountant','staff') NOT NULL DEFAULT 'staff'");
        await addColumnIfMissing("users", "password", "password VARCHAR(255) NOT NULL DEFAULT ''");
        await addColumnIfMissing("users", "username", "username VARCHAR(100) NOT NULL DEFAULT ''");

        await modifyColumnIfExists("rooms", "status", "status ENUM('available','occupied','maintenance','cleaning') NOT NULL DEFAULT 'available'");
        await modifyColumnIfExists("users", "role", "role ENUM('super_admin','hotel_admin','manager','receptionist','housekeeping','accountant','staff') NOT NULL DEFAULT 'staff'");

        if (await columnExists("users", "role")) {
            await db.query("UPDATE users SET role = 'super_admin' WHERE role = 'admin'");
            console.log("Normalized old user role values.");
        }

        if (!(await columnExists("bookings", "hotel_id"))) {
            await db.query(`ALTER TABLE bookings ADD COLUMN hotel_id INT(11) NOT NULL DEFAULT ${hotelId}`);
            console.log("Added hotel_id to bookings.");
        }

        if (!(await columnExists("payments", "hotel_id"))) {
            await db.query(`ALTER TABLE payments ADD COLUMN hotel_id INT(11) NOT NULL DEFAULT ${hotelId}`);
            console.log("Added hotel_id to payments.");
        }

        await addColumnIfMissing("guests", "status", "status ENUM('active','reserved','completed','cancelled') NOT NULL DEFAULT 'active'");
        await addColumnIfMissing("guests", "gender", "gender ENUM('Male','Female','Other') DEFAULT NULL");
        await addColumnIfMissing("guests", "nationality", "nationality VARCHAR(100) DEFAULT NULL");
        await addColumnIfMissing("staff", "department", "department VARCHAR(100) NOT NULL DEFAULT 'General'");
        await addColumnIfMissing("staff", "gender", "gender ENUM('Male','Female','Other') DEFAULT NULL");
        await addColumnIfMissing("staff", "dob", "dob DATE DEFAULT NULL");
        await addColumnIfMissing("staff", "employment", "employment VARCHAR(50) DEFAULT 'Full-time'");
        await addColumnIfMissing("staff", "joining_date", "joining_date DATE DEFAULT NULL");
        await addColumnIfMissing("staff", "salary", "salary DECIMAL(12,2) DEFAULT NULL");
        await addColumnIfMissing("staff", "emergency_name", "emergency_name VARCHAR(150) DEFAULT NULL");
        await addColumnIfMissing("staff", "emergency_phone", "emergency_phone VARCHAR(30) DEFAULT NULL");
        await addColumnIfMissing("staff", "notes", "notes TEXT DEFAULT NULL");
        await addColumnIfMissing("room_types", "description", "description TEXT DEFAULT NULL");

        if (!(await tableExists("housekeeping_tasks"))) {
            await db.query(`
                CREATE TABLE housekeeping_tasks (
                    id INT(11) NOT NULL AUTO_INCREMENT,
                    hotel_id INT(11) NOT NULL,
                    room_id INT(11) NOT NULL,
                    staff_id INT(11) DEFAULT NULL,
                    priority ENUM('Low','Normal','High') NOT NULL DEFAULT 'Normal',
                    status ENUM('Dirty','Cleaning','Clean','Inspected','Maintenance') NOT NULL DEFAULT 'Dirty',
                    start_time DATETIME DEFAULT NULL,
                    completed_time DATETIME DEFAULT NULL,
                    task_date DATE NOT NULL,
                    notes TEXT DEFAULT NULL,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(),
                    PRIMARY KEY (id),
                    KEY room_id (room_id),
                    KEY staff_id (staff_id),
                    KEY hotel_id (hotel_id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
            `);
            console.log("Created housekeeping_tasks table.");
        }

        if (!(await tableExists("inventory_items"))) {
            await db.query(`
                CREATE TABLE inventory_items (
                    id INT(11) NOT NULL AUTO_INCREMENT,
                    hotel_id INT(11) NOT NULL,
                    name VARCHAR(150) NOT NULL,
                    category VARCHAR(100) DEFAULT NULL,
                    quantity DECIMAL(12,2) NOT NULL DEFAULT 0.00,
                    unit VARCHAR(50) DEFAULT 'pcs',
                    reorder_level DECIMAL(12,2) DEFAULT 0.00,
                    supplier VARCHAR(150) DEFAULT NULL,
                    location VARCHAR(150) DEFAULT NULL,
                    status ENUM('in_stock','low_stock','out_of_stock') NOT NULL DEFAULT 'in_stock',
                    notes TEXT DEFAULT NULL,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(),
                    UPDATED_AT TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP() ON UPDATE CURRENT_TIMESTAMP(),
                    PRIMARY KEY (id),
                    KEY hotel_id (hotel_id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
            `);
            console.log("Created inventory_items table.");
        }

        if (!(await tableExists("inventory_movements"))) {
            await db.query(`
                CREATE TABLE inventory_movements (
                    id INT(11) NOT NULL AUTO_INCREMENT,
                    hotel_id INT(11) NOT NULL,
                    item_id INT(11) NOT NULL,
                    movement_type ENUM('in','out') NOT NULL,
                    quantity DECIMAL(12,2) NOT NULL,
                    reference VARCHAR(150) DEFAULT NULL,
                    notes TEXT DEFAULT NULL,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP(),
                    PRIMARY KEY (id),
                    KEY item_id (item_id),
                    KEY hotel_id (hotel_id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
            `);
            console.log("Created inventory_movements table.");
        }

        console.log("Schema migration completed.");
    } catch (err) {
        console.error("Migration failed:", err);
        process.exit(1);
    } finally {
        process.exit(0);
    }
}

runMigration();
