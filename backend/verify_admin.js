const db = require('./db');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';

(async () => {
  try {
    const [rows] = await db.query('SELECT id, username, email, role, status, hotel_id, created_at FROM users WHERE username = ? OR email = ? LIMIT 1', [ADMIN_USERNAME, ADMIN_EMAIL]);
    if (!rows.length) {
      console.log('NOT_FOUND');
      process.exit(0);
    }
    console.log(JSON.stringify(rows[0], null, 2));
    process.exit(0);
  } catch (err) {
    console.error('ERR', err.message || err);
    process.exit(1);
  }
})();
