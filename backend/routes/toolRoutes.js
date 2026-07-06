const express = require('express');
const { Tool } = require('../models');
const upload = require('../middleware/upload');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route  GET /api/tools
// @desc   List all tools (mechanic + admin can view)
router.get('/', protect, async (req, res) => {
  try {
    const tools = await Tool.findAll({ order: [['createdAt', 'DESC']] });
    res.json(tools);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  POST /api/tools
// @desc   Add a new tool (admin only)
router.post('/', protect, adminOnly, upload.single('image'), async (req, res) => {
  try {
    const { name, category, inventoryNumber, totalQuantity } = req.body;
    if (!name || !category || !inventoryNumber) {
      return res.status(400).json({ message: 'Name, category and inventory number are required' });
    }

    const existing = await Tool.findOne({ where: { inventoryNumber } });
    if (existing) {
      return res.status(400).json({ message: 'Inventory number already exists' });
    }

    const qty = Number(totalQuantity) || 1;

    const tool = await Tool.create({
      name,
      category,
      inventoryNumber,
      totalQuantity: qty,
      availableQuantity: qty,
      image: req.file ? `/uploads/${req.file.filename}` : '',
    });

    res.status(201).json(tool);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  PUT /api/tools/:id
// @desc   Update a tool (admin only)
router.put('/:id', protect, adminOnly, upload.single('image'), async (req, res) => {
  try {
    const tool = await Tool.findByPk(req.params.id);
    if (!tool) return res.status(404).json({ message: 'Tool not found' });

    const { name, category, totalQuantity, availableQuantity } = req.body;
    if (name) tool.name = name;
    if (category) tool.category = category;
    if (totalQuantity) tool.totalQuantity = Number(totalQuantity);
    if (availableQuantity !== undefined) tool.availableQuantity = Number(availableQuantity);
    if (req.file) tool.image = `/uploads/${req.file.filename}`;

    await tool.save();
    res.json(tool);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  DELETE /api/tools/:id
// @desc   Delete a tool (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const tool = await Tool.findByPk(req.params.id);
    if (!tool) return res.status(404).json({ message: 'Tool not found' });
    await tool.destroy();
    res.json({ message: 'Tool deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

