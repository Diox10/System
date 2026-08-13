const db = require('./db');
const bcrypt = require('bcrypt');
const fs = require('fs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ChangeMe!2026';

async function run() {
  try {
    const saltRounds = 10;
    const hashed = await bcrypt.hash(ADMIN_PASSWORD, saltRounds);

    // Ensure a hotel exists
    const [hotels] = await db.query('SELECT id FROM hotels ORDER BY id ASC LIMIT 1');
    let hotelId;
    if (hotels.length === 0) {
      const [r] = await db.query('INSERT INTO hotels (name, address, timezone, currency) VALUES (?, ?, ?, ?)', ['Dev Hotel', 'Localhost', 'UTC', 'RWF']);
      hotelId = r.insertId;
      console.log('Created default hotel id', hotelId);
    } else {
      hotelId = hotels[0].id;
    }

    // Check for existing user by username or email
    const [existing] = await db.query('SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1', [ADMIN_USERNAME, ADMIN_EMAIL]);
    if (existing.length) {
      console.log('Admin user already exists, id=', existing[0].id);
      process.exit(0);
    }

    const [result] = await db.query('INSERT INTO users (username, password, role, status, hotel_id, email) VALUES (?, ?, ?, ?, ?, ?)', [ADMIN_USERNAME, hashed, 'hotel_admin', 'active', hotelId, ADMIN_EMAIL]);

    console.log('Seeded admin user id=', result.insertId);
    process.exit(0);
  } catch (err) {
    console.error('Seed admin error:', err.message || err);
    process.exit(1);
  }
}

run();
