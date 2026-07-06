const express = require('express');
const { Mechanic, Tool, IssueRecord } = require('../models');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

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
    const mechanics = await Mechanic.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
    });
    res.json(mechanics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/tools', async (req, res) => {
  try {
    const tools = await Tool.findAll({ order: [['createdAt', 'DESC']] });
    res.json(tools);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/issue-records', async (req, res) => {
  try {
    const issueRecords = await IssueRecord.findAll({
      include: [
        { model: Tool, as: 'tool' },
        { model: Mechanic, as: 'mechanic', attributes: { exclude: ['password'] } },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(issueRecords);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/all', async (req, res) => {
  try {
    const [mechanics, tools, issueRecords] = await Promise.all([
      Mechanic.findAll({ attributes: { exclude: ['password'] }, order: [['createdAt', 'DESC']] }),
      Tool.findAll({ order: [['createdAt', 'DESC']] }),
      IssueRecord.findAll({
        include: [
          { model: Tool, as: 'tool' },
          { model: Mechanic, as: 'mechanic', attributes: { exclude: ['password'] } },
        ],
        order: [['createdAt', 'DESC']],
      }),
    ]);

    res.json({ mechanics, tools, issueRecords });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
