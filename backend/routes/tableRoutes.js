const express = require('express');
const { pool } = require('../config/db');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

const mapIssueRecord = (record) => ({
  ...record,
  tool: record.toolId
    ? {
        id: record.toolId,
        name: record.toolName,
        category: record.toolCategory,
        image: record.toolImage,
        inventoryNumber: record.toolInventoryNumber,
        totalQuantity: record.toolTotalQuantity,
        availableQuantity: record.toolAvailableQuantity,
      }
    : null,
  mechanic: record.mechanicId
    ? {
        id: record.mechanicId,
        name: record.mechanicName,
        email: record.mechanicEmail,
        mobile: record.mechanicMobile,
        level: record.mechanicLevel,
        picture: record.mechanicPicture,
      }
    : null,
});

router.use(protect, adminOnly);

router.get('/', (req, res) => {
  res.json({
    tables: ['mechanics', 'tools', 'issue-records'],
    routes: {
      mechanics: '/api/tables/mechanics',
      tools: '/api/tables/tools',
      issueRecords: '/api/tables/issue-records',
      all: '/api/tables/all',
    },
  });
});

router.get('/mechanics', async (req, res) => {
  try {
    const [mechanics] = await pool.query(
      'SELECT id, name, email, mobile, level, picture, createdAt, updatedAt FROM mechanics ORDER BY createdAt DESC'
    );
    res.json(mechanics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/tools', async (req, res) => {
  try {
    const [tools] = await pool.query('SELECT * FROM tools ORDER BY createdAt DESC');
    res.json(tools);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/issue-records', async (req, res) => {
  try {
    const [records] = await pool.query(
      `SELECT ir.*,
              t.name AS toolName, t.category AS toolCategory, t.image AS toolImage,
              t.inventoryNumber AS toolInventoryNumber, t.totalQuantity AS toolTotalQuantity,
              t.availableQuantity AS toolAvailableQuantity,
              m.name AS mechanicName, m.email AS mechanicEmail, m.mobile AS mechanicMobile,
              m.level AS mechanicLevel, m.picture AS mechanicPicture
       FROM issue_records ir
       LEFT JOIN tools t ON t.id = ir.toolId
       LEFT JOIN mechanics m ON m.id = ir.mechanicId
       ORDER BY ir.createdAt DESC`
    );
    res.json(records.map(mapIssueRecord));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/all', async (req, res) => {
  try {
    const [mechanics] = await pool.query(
      'SELECT id, name, email, mobile, level, picture, createdAt, updatedAt FROM mechanics ORDER BY createdAt DESC'
    );
    const [tools] = await pool.query('SELECT * FROM tools ORDER BY createdAt DESC');
    const [records] = await pool.query(
      `SELECT ir.*,
              t.name AS toolName, t.category AS toolCategory, t.image AS toolImage,
              t.inventoryNumber AS toolInventoryNumber, t.totalQuantity AS toolTotalQuantity,
              t.availableQuantity AS toolAvailableQuantity,
              m.name AS mechanicName, m.email AS mechanicEmail, m.mobile AS mechanicMobile,
              m.level AS mechanicLevel, m.picture AS mechanicPicture
       FROM issue_records ir
       LEFT JOIN tools t ON t.id = ir.toolId
       LEFT JOIN mechanics m ON m.id = ir.mechanicId
       ORDER BY ir.createdAt DESC`
    );

    res.json({ mechanics, tools, issueRecords: records.map(mapIssueRecord) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
