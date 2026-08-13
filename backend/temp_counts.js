const db = require('./db');
(async () => {
  try {
    const tables = ['hotels','room_types','rooms','guests','bookings','payments','users'];
    for (const t of tables) {
      const [rows] = await db.query('SELECT COUNT(*) AS c FROM ??', [t]);
      console.log(`${t}: ${rows[0].c}`);
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
