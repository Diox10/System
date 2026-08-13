const db = require('./db');
(async () => {
  try {
    const [tables] = await db.query('SHOW TABLES');
    console.log('TABLES:', tables.map(r => Object.values(r)[0]).join(', '));
    const targets = ['hotels','room_types','rooms','guests','bookings','payments','users','housekeeping_tasks','inventory_items','inventory_movements'];
    for (const t of targets) {
      const [rows] = await db.query('SHOW TABLES LIKE ?', [t]);
      if (rows.length) {
        const [schema] = await db.query('SHOW CREATE TABLE ??', [t]);
        console.log('---', t, '---');
        console.log(schema[0]['Create Table']);
      } else {
        console.log('---', t, 'MISSING');
      }
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
