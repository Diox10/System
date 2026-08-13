const fetch = global.fetch || require('node-fetch');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });

const username = process.env.ADMIN_USERNAME || 'admin';
const password = process.env.ADMIN_PASSWORD || '';
const base = 'http://localhost:5000/api/v1';

(async () => {
  try {
    console.log(JSON.stringify({ test: 'login_start', username }));
    const res = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const body = await res.json().catch(() => ({}));
    console.log(JSON.stringify({ status: res.status, body }));

    if (!res.ok) {
      console.error('LOGIN_FAILED');
      process.exit(1);
    }

    const token = (body.data && body.data.token) || body.token || null;
    if (!token) {
      console.error('NO_TOKEN');
      process.exit(2);
    }

    console.log(JSON.stringify({ gotToken: !!token }));

    // call protected endpoint
    const roomsRes = await fetch(`${base}/rooms`, { headers: { Authorization: `Bearer ${token}` } });
    const roomsBody = await roomsRes.json().catch(() => ({}));
    console.log(JSON.stringify({ roomsStatus: roomsRes.status, roomsBodySummary: Array.isArray(roomsBody.data) ? { items: roomsBody.data.length } : (roomsBody.data && Array.isArray(roomsBody.data.items) ? { items: roomsBody.data.items.length } : roomsBody) }));

    process.exit(0);
  } catch (err) {
    console.error('ERR', err && err.message ? err.message : String(err));
    process.exit(3);
  }
})();
