const db = require('./db');

async function verify() {
  const requiredTables = [
    'hotels',
    'room_types',
    'rooms',
    'guests',
    'bookings',
    'payments',
    'users',
    'housekeeping_tasks',
    'inventory_items',
    'inventory_movements'
  ];

  const output = {
    migrationRun: false,
    tables: {},
    roles: null,
    roomStatus: null,
    foreignKeys: {},
    rowCounts: {},
    errors: []
  };

  try {
    const [tables] = await db.query('SHOW TABLES');
    const tableNames = tables.map(r => Object.values(r)[0]);

    for (const table of requiredTables) {
      output.tables[table] = {
        exists: tableNames.includes(table),
        columns: [],
        hotel_id: false
      };
      if (output.tables[table].exists) {
        const [columns] = await db.query('SHOW COLUMNS FROM ??', [table]);
        output.tables[table].columns = columns.map(c => ({
          field: c.Field,
          type: c.Type,
          null: c.Null,
          key: c.Key,
          default: c.Default,
          extra: c.Extra
        }));
        output.tables[table].hotel_id = columns.some(c => c.Field === 'hotel_id');
      }
    }

    if (output.tables.users.exists) {
      const roleCol = output.tables.users.columns.find(c => c.field === 'role');
      if (roleCol) {
        output.roles = roleCol.type;
        output.tables.users.roleValues = roleCol.type;
      }
      const [users] = await db.query('SELECT DISTINCT role FROM users');
      output.users = users.map(r => r.role);
      output.normalizedRoles = !output.users.some(role => role === 'admin');
    }

    if (output.tables.rooms.exists) {
      const statusCol = output.tables.rooms.columns.find(c => c.field === 'status');
      output.roomStatus = statusCol ? statusCol.type : null;
      const [statuses] = await db.query('SELECT DISTINCT status FROM rooms');
      output.roomStatusesInData = statuses.map(r => r.status);
    }

    const fkChecks = [
      { table: 'rooms', column: 'room_type_id', ref: 'room_types' },
      { table: 'bookings', column: 'guest_id', ref: 'guests' },
      { table: 'bookings', column: 'room_id', ref: 'rooms' },
      { table: 'payments', column: 'booking_id', ref: 'bookings' }
    ];

    for (const fk of fkChecks) {
      const [rows] = await db.query(
        `SELECT CONSTRAINT_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ? AND REFERENCED_TABLE_NAME IS NOT NULL`,
        [fk.table, fk.column]
      );
      output.foreignKeys[`${fk.table}.${fk.column}`] = rows;
    }

    for (const table of requiredTables) {
      if (output.tables[table].exists) {
        const [counts] = await db.query('SELECT COUNT(*) AS count FROM ??', [table]);
        output.rowCounts[table] = counts[0].count;
      }
    }

    output.migrationRun = true;
  } catch (err) {
    output.errors.push(err && err.message ? err.message : String(err));
  }

  console.log(JSON.stringify(output, null, 2));
}

verify();
