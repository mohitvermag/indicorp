const express = require('express');
const { Tool, Mechanic, IssueRecord } = require('../models');
const { protect, mechanicOnly, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route  POST /api/issues/issue
// @desc   Mechanic issues a tool for maintenance work
router.post('/issue', protect, mechanicOnly, async (req, res) => {
  try {
    const { toolId, quantity } = req.body;
    const qty = Number(quantity) || 1;

    const tool = await Tool.findByPk(toolId);
    if (!tool) return res.status(404).json({ message: 'Tool not found' });

    if (tool.availableQuantity < qty) {
      return res.status(400).json({ message: 'Not enough quantity available' });
    }

    tool.availableQuantity -= qty;
    await tool.save();

    const record = await IssueRecord.create({
      toolId: tool.id,
      mechanicId: req.user.id,
      quantityIssued: qty,
      status: 'Issued',
    });

    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  PUT /api/issues/return/:id
// @desc   Mechanic returns a tool after work is done
router.put('/return/:id', protect, mechanicOnly, async (req, res) => {
  try {
    const record = await IssueRecord.findByPk(req.params.id);
    if (!record) return res.status(404).json({ message: 'Issue record not found' });
    if (record.status === 'Returned') {
      return res.status(400).json({ message: 'Tool already returned' });
    }

    record.status = 'Returned';
    record.returnDate = new Date();
    await record.save();

    const tool = await Tool.findByPk(record.toolId);
    if (tool) {
      tool.availableQuantity += record.quantityIssued;
      await tool.save();
    }

    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  GET /api/issues/my
// @desc   Logged in mechanic's own issued/returned tools
router.get('/my', protect, mechanicOnly, async (req, res) => {
  try {
    const records = await IssueRecord.findAll({
      where: { mechanicId: req.user.id },
      include: [{ model: Tool, as: 'tool', attributes: ['name', 'category', 'image', 'inventoryNumber'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  GET /api/issues/register
// @desc   Full issue register (all records)
router.get('/register', protect, adminOnly, async (req, res) => {
  try {
    const records = await IssueRecord.findAll({
      include: [
        { model: Tool, as: 'tool', attributes: ['name', 'inventoryNumber'] },
        { model: Mechanic, as: 'mechanic', attributes: ['name', 'email', 'level'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

