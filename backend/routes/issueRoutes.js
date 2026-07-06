const express = require('express');
const { pool } = require('../config/db');
const { protect, mechanicOnly, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.post('/issue', protect, mechanicOnly, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { toolId, quantity } = req.body;
    const qty = Number(quantity) || 1;

    await connection.beginTransaction();

    const [toolRows] = await connection.query('SELECT * FROM tools WHERE id = ? FOR UPDATE', [toolId]);
    const tool = toolRows[0];
    if (!tool) {
      await connection.rollback();
      return res.status(404).json({ message: 'Tool not found' });
    }

    if (tool.availableQuantity < qty) {
      await connection.rollback();
      return res.status(400).json({ message: 'Not enough quantity available' });
    }

    await connection.query('UPDATE tools SET availableQuantity = availableQuantity - ?, updatedAt = NOW() WHERE id = ?', [qty, toolId]);

    const [result] = await connection.query(
      `INSERT INTO issue_records (toolId, mechanicId, quantityIssued, issueDate, status, purpose, createdAt, updatedAt)
       VALUES (?, ?, ?, NOW(), 'Issued', 'Maintenance and support work', NOW(), NOW())`,
      [toolId, req.user.id, qty]
    );

    const [recordRows] = await connection.query('SELECT * FROM issue_records WHERE id = ?', [result.insertId]);
    await connection.commit();
    res.status(201).json(recordRows[0]);
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ message: err.message });
  } finally {
    connection.release();
  }
});

router.put('/return/:id', protect, mechanicOnly, async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [recordRows] = await connection.query(
      'SELECT * FROM issue_records WHERE id = ? AND mechanicId = ? FOR UPDATE',
      [req.params.id, req.user.id]
    );
    const record = recordRows[0];

    if (!record) {
      await connection.rollback();
      return res.status(404).json({ message: 'Issue record not found' });
    }
    if (record.status === 'Returned') {
      await connection.rollback();
      return res.status(400).json({ message: 'Tool already returned' });
    }

    await connection.query(
      "UPDATE issue_records SET status = 'Returned', returnDate = NOW(), updatedAt = NOW() WHERE id = ?",
      [req.params.id]
    );
    await connection.query('UPDATE tools SET availableQuantity = availableQuantity + ?, updatedAt = NOW() WHERE id = ?', [
      record.quantityIssued,
      record.toolId,
    ]);

    const [updatedRows] = await connection.query('SELECT * FROM issue_records WHERE id = ?', [req.params.id]);
    await connection.commit();
    res.json(updatedRows[0]);
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ message: err.message });
  } finally {
    connection.release();
  }
});

router.get('/my', protect, mechanicOnly, async (req, res) => {
  try {
    const [records] = await pool.query(
      `SELECT ir.*, t.name AS toolName, t.category AS toolCategory, t.image AS toolImage, t.inventoryNumber AS toolInventoryNumber
       FROM issue_records ir
       LEFT JOIN tools t ON t.id = ir.toolId
       WHERE ir.mechanicId = ?
       ORDER BY ir.createdAt DESC`,
      [req.user.id]
    );

    res.json(
      records.map((record) => ({
        ...record,
        tool: {
          name: record.toolName,
          category: record.toolCategory,
          image: record.toolImage,
          inventoryNumber: record.toolInventoryNumber,
        },
      }))
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/register', protect, adminOnly, async (req, res) => {
  try {
    const [records] = await pool.query(
      `SELECT ir.*, t.name AS toolName, t.inventoryNumber AS toolInventoryNumber,
              m.name AS mechanicName, m.email AS mechanicEmail, m.level AS mechanicLevel
       FROM issue_records ir
       LEFT JOIN tools t ON t.id = ir.toolId
       LEFT JOIN mechanics m ON m.id = ir.mechanicId
       ORDER BY ir.createdAt DESC`
    );

    res.json(
      records.map((record) => ({
        ...record,
        tool: {
          name: record.toolName,
          inventoryNumber: record.toolInventoryNumber,
        },
        mechanic: {
          name: record.mechanicName,
          email: record.mechanicEmail,
          level: record.mechanicLevel,
        },
      }))
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
