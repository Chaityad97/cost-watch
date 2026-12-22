const express = require('express');
const CostEntry = require('../models/CostEntry');
const Service = require('../models/Service');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const services = await Service.find({});
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { name, provider, team, monthlyBudget } = req.body;
  if (!name || !provider) {
    return res.status(400).json({ error: 'name and provider are required' });
  }
  try {
    const service = new Service({ name, provider, team, monthlyBudget });
    await service.save();
    res.status(201).json(service);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, provider, team, monthlyBudget } = req.body;
    const service = await Service.findByIdAndUpdate(
      id,
      { name, provider, team, monthlyBudget },
      { new: true, runValidators: true }
    );
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.json(service);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await Service.deleteOne({ _id: req.params.id });
    await CostEntry.deleteMany({ serviceId: req.params.id });
    res.status(result.deletedCount > 0 ? 200 : 404).json({ deleted: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;