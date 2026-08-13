const db = require('../db');
const bcrypt = require('bcrypt');
const { success, error } = require('../utils/response');

async function listUsers(req, res) {
  try {
    const [rows] = await db.query('SELECT id, username, email, role, status, hotel_id, created_at FROM users WHERE hotel_id = ?', [req.user.hotel_id]);
    return success(res, rows);
  } catch (err) {
    console.error('List users error:', err);
    return error(res, 'Failed to list users');
  }
}

async function createUser(req, res) {
  try {
    const { username, email, role = 'staff', password } = req.body;

    const [exists] = await db.query('SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1', [username, email]);
    if (exists.length) return error(res, 'User with username or email already exists', 400);

    const pwd = password || Math.random().toString(36).slice(-8);
    const hashed = await bcrypt.hash(pwd, 10);

    const [result] = await db.query('INSERT INTO users (username, password, role, status, hotel_id, email) VALUES (?, ?, ?, ?, ?, ?)', [username, hashed, role, 'inactive', req.user.hotel_id, email || null]);

    // Return the generated password to the caller so admin can share it securely.
    return success(res, { id: result.insertId, password: pwd }, 'User created', 201);
  } catch (err) {
    console.error('Create user error:', err);
    return error(res, 'Failed to create user');
  }
}

async function getUser(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT id, username, email, role, status, hotel_id, created_at FROM users WHERE id = ? AND hotel_id = ?', [id, req.user.hotel_id]);
    if (!rows.length) return error(res, 'User not found', 404);
    return success(res, rows[0]);
  } catch (err) {
    console.error('Get user error:', err);
    return error(res, 'Failed to fetch user');
  }
}

async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const { role, status, email } = req.body;

    const [result] = await db.query('UPDATE users SET role = ?, status = ?, email = ? WHERE id = ? AND hotel_id = ?', [role, status, email || null, id, req.user.hotel_id]);
    if (result.affectedRows === 0) return error(res, 'User not found', 404);
    return success(res, null, 'User updated');
  } catch (err) {
    console.error('Update user error:', err);
    return error(res, 'Failed to update user');
  }
}

async function activateUser(req, res) {
  try {
    const { id } = req.params;
    const [result] = await db.query('UPDATE users SET status = ? WHERE id = ? AND hotel_id = ?', ['active', id, req.user.hotel_id]);
    if (result.affectedRows === 0) return error(res, 'User not found', 404);
    return success(res, null, 'User activated');
  } catch (err) {
    console.error('Activate user error:', err);
    return error(res, 'Failed to activate user');
  }
}

async function deactivateUser(req, res) {
  try {
    const { id } = req.params;
    const [result] = await db.query('UPDATE users SET status = ? WHERE id = ? AND hotel_id = ?', ['inactive', id, req.user.hotel_id]);
    if (result.affectedRows === 0) return error(res, 'User not found', 404);
    return success(res, null, 'User deactivated');
  } catch (err) {
    console.error('Deactivate user error:', err);
    return error(res, 'Failed to deactivate user');
  }
}

async function changePassword(req, res) {
  try {
    const { id } = req.params;
    const { oldPassword, newPassword } = req.body;

    // Only allow user themselves or admins to change password
    if (req.user.userId !== Number(id) && !['super_admin','hotel_admin','manager'].includes(req.user.role)) {
      return error(res, 'Forbidden', 403);
    }

    const [rows] = await db.query('SELECT password FROM users WHERE id = ? AND hotel_id = ?', [id, req.user.hotel_id]);
    if (!rows.length) return error(res, 'User not found', 404);

    const current = rows[0].password;
    if (oldPassword) {
      const ok = await bcrypt.compare(oldPassword, current);
      if (!ok) return error(res, 'Old password incorrect', 400);
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password = ? WHERE id = ? AND hotel_id = ?', [hashed, id, req.user.hotel_id]);
    return success(res, null, 'Password changed');
  } catch (err) {
    console.error('Change password error:', err);
    return error(res, 'Failed to change password');
  }
}

module.exports = {
  listUsers,
  createUser,
  getUser,
  updateUser,
  activateUser,
  deactivateUser,
  changePassword
};
