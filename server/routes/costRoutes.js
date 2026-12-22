const express = require('express');
const CostEntry = require('../models/CostEntry');
const Service = require('../models/Service');

const router = express.Router();

// GET /api/costs — retrieve all cost entries
router.get('/', async (req, res) => {
  try {
    const entries = await CostEntry.find({}).sort({ createdAt: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/costs — add a monthly cost entry
router.post('/', async (req, res) => {
  const { serviceId, month, amount } = req.body;
  if (!serviceId || !month || amount === undefined || amount < 0 || isNaN(amount)) {
    return res.status(400).json({ error: 'serviceId, month, amount required; amount >= 0' });
  }
  try {
    const entry = new CostEntry({ serviceId, month, amount });
    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/costs/upload — import one CSV row: "serviceName,month,amount"
router.post('/upload', async (req, res) => {
  const lines = String(req.body.text || '').replace(/^\uFEFF/, '')
    .split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines[0]?.toLowerCase().startsWith('servicename,')) lines.shift();
  if (!lines.length) return res.status(400).json({ error: 'CSV is empty' });

  let imported = 0;
  const errors = [];
  for (const [i, line] of lines.entries()) {
    const [name, month, amount] = line.split(',').map((p) => p.trim());
    try {
      if (!name || !month || !amount) throw new Error('expected serviceName,month,amount');
      const service = await Service.findOne({ name }).collation({ locale: 'en', strength: 2 });
      if (!service) throw new Error(`service not found: ${name}`);
      await CostEntry.create({ serviceId: service._id, month, amount: Number(amount) });
      imported++;
    } catch (err) {
      errors.push({ row: i + 1, error: err.message });
    }
  }
  res.status(imported ? 201 : 400).json({ imported, errors });
});

// DELETE /api/costs/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await CostEntry.deleteOne({ _id: req.params.id });
    res.status(result.deletedCount > 0 ? 200 : 404).json({ deleted: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;