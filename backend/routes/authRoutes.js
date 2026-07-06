const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const upload = require('../middleware/upload');

const router = express.Router();

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mobileRegex = /^[0-9]{10}$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{6,}$/;

router.post('/register', upload.single('picture'), async (req, res) => {
  try {
    const { name, email, mobile, password, level } = req.body;
    const normalizedEmail = email?.toLowerCase();

    if (!name || !email || !mobile || !password || !level) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    if (!mobileRegex.test(mobile)) {
      return res.status(400).json({ message: 'Mobile number must be exactly 10 digits' });
    }
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message: 'Password must be alphanumeric and contain at least one special character (min 6 chars)',
      });
    }

    const [emailRows] = await pool.query('SELECT id FROM mechanics WHERE email = ? LIMIT 1', [normalizedEmail]);
    if (emailRows.length) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const [mobileRows] = await pool.query('SELECT id FROM mechanics WHERE mobile = ? LIMIT 1', [mobile]);
    if (mobileRows.length) {
      return res.status(400).json({ message: 'Mobile number already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const picture = req.file ? `/uploads/${req.file.filename}` : '';

    const [result] = await pool.query(
      `INSERT INTO mechanics (name, email, mobile, password, level, picture, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [name, normalizedEmail, mobile, hashedPassword, level, picture]
    );

    res.status(201).json({
      message: 'Mechanic registered successfully',
      mechanic: {
        id: result.insertId,
        name,
        email: normalizedEmail,
        level,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query('SELECT * FROM mechanics WHERE email = ? LIMIT 1', [email?.toLowerCase()]);
    const mechanic = rows[0];

    if (!mechanic) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, mechanic.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(mechanic.id, 'mechanic');
    res.json({
      token,
      user: {
        id: mechanic.id,
        name: mechanic.name,
        email: mechanic.email,
        level: mechanic.level,
        picture: mechanic.picture,
        role: 'mechanic',
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/admin-login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) {
      return res.status(400).json({ message: 'Invalid admin credentials' });
    }
    const token = generateToken('admin', 'admin');
    res.json({
      token,
      user: { id: 'admin', name: 'Admin', email, role: 'admin' },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
