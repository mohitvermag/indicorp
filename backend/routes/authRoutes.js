const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Mechanic } = require('../models');
const upload = require('../middleware/upload');

const router = express.Router();

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mobileRegex = /^[0-9]{10}$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{6,}$/;

// @route  POST /api/auth/register
// @desc   Register a new mechanic
router.post('/register', upload.single('picture'), async (req, res) => {
  try {
    const { name, email, mobile, password, level } = req.body;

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

    const existingEmail = await Mechanic.findOne({ where: { email: email.toLowerCase() } });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const existingMobile = await Mechanic.findOne({ where: { mobile } });
    if (existingMobile) {
      return res.status(400).json({ message: 'Mobile number already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const mechanic = await Mechanic.create({
      name,
      email: email.toLowerCase(),
      mobile,
      password: hashedPassword,
      level,
      picture: req.file ? `/uploads/${req.file.filename}` : '',
    });

    res.status(201).json({
      message: 'Mechanic registered successfully',
      mechanic: {
        id: mechanic.id,
        name: mechanic.name,
        email: mechanic.email,
        level: mechanic.level,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  POST /api/auth/login
// @desc   Mechanic login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const mechanic = await Mechanic.findOne({ where: { email: email?.toLowerCase() } });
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

// @route  POST /api/auth/admin-login
// @desc   Admin login (credentials from .env, single admin for this test project)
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
