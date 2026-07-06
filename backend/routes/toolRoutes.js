const express = require('express');
const { pool } = require('../config/db');
const upload = require('../middleware/upload');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const [tools] = await pool.query('SELECT * FROM tools ORDER BY createdAt DESC');
    res.json(tools);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, adminOnly, upload.single('image'), async (req, res) => {
  try {
    const { name, category, inventoryNumber, totalQuantity } = req.body;
    if (!name || !category || !inventoryNumber) {
      return res.status(400).json({ message: 'Name, category and inventory number are required' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Tool image is required' });
    }

    const [existing] = await pool.query('SELECT id FROM tools WHERE inventoryNumber = ? LIMIT 1', [inventoryNumber]);
    if (existing.length) {
      return res.status(400).json({ message: 'Inventory number already exists' });
    }

    const qty = Number(totalQuantity) || 1;
    const image = `/uploads/${req.file.filename}`;

    const [result] = await pool.query(
      `INSERT INTO tools (name, category, image, inventoryNumber, totalQuantity, availableQuantity, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [name, category, image, inventoryNumber, qty, qty]
    );

    const [rows] = await pool.query('SELECT * FROM tools WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', protect, adminOnly, upload.single('image'), async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tools WHERE id = ? LIMIT 1', [req.params.id]);
    const tool = rows[0];
    if (!tool) return res.status(404).json({ message: 'Tool not found' });

    const name = req.body.name || tool.name;
    const category = req.body.category || tool.category;
    const totalQuantity = req.body.totalQuantity ? Number(req.body.totalQuantity) : tool.totalQuantity;
    const availableQuantity = req.body.availableQuantity !== undefined ? Number(req.body.availableQuantity) : tool.availableQuantity;
    const image = req.file ? `/uploads/${req.file.filename}` : tool.image;

    await pool.query(
      `UPDATE tools
       SET name = ?, category = ?, totalQuantity = ?, availableQuantity = ?, image = ?, updatedAt = NOW()
       WHERE id = ?`,
      [name, category, totalQuantity, availableQuantity, image, req.params.id]
    );

    const [updatedRows] = await pool.query('SELECT * FROM tools WHERE id = ?', [req.params.id]);
    res.json(updatedRows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id FROM tools WHERE id = ? LIMIT 1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Tool not found' });

    await pool.query('DELETE FROM tools WHERE id = ?', [req.params.id]);
    res.json({ message: 'Tool deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
