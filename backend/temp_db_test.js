const db = require('./db');

(async () => {
  try {
    const [rows] = await db.query('SELECT 1+1 AS result');
    console.log(JSON.stringify(rows));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
