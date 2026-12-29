const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

function makeToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
}

async function register(req, res) {
  const { name, email, password, role, specialization } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({
      message: 'name, email, password and role are required'
    });
  }

  if (role !== 'PATIENT' && role !== 'DOCTOR') {
    return res.status(400).json({
      message: 'role must be PATIENT or DOCTOR'
    });
  }

  if (role === 'DOCTOR' && !specialization) {
    return res.status(400).json({
      message: 'specialization is required for doctors'
    });
  }

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);

    if (existing.length > 0) {
      return res.status(409).json({
        message: 'This email is already registered'
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      'INSERT INTO users (name, email, password, role, specialization) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashed, role, role === 'DOCTOR' ? specialization : null]
    );

    if (role === 'PATIENT') {
      await db.query('INSERT INTO patient_profiles (user_id) VALUES (?)', [result.insertId]);
    }

    const [rows] = await db.query(
      'SELECT id, name, email, role, specialization FROM users WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      user: rows[0],
      token: makeToken(rows[0])
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Registration failed'
    });
  }
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: 'email and password are required'
    });
  }

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const ok = await bcrypt.compare(password, user.password);

    if (!ok) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    res.status(200).json({
      token: makeToken(user)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Login failed'
    });
  }
}

module.exports = { register, login };
