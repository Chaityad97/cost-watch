const express = require('express');
const CostEntry = require('../models/CostEntry');
const Service = require('../models/Service');
const { computeFlags } = require('../services/detection');

const router = express.Router();
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

// The three calendar months before the given one
function previousMonths(month) {
  const [y, m] = month.split('-').map(Number);
  return [3, 2, 1].map((n) => new Date(Date.UTC(y, m - 1 - n, 1)).toISOString().slice(0, 7));
}

router.get('/', async (req, res) => {
  try {
    if (req.query.month && !MONTH.test(req.query.month)) {
      return res.status(400).json({ error: 'month must be YYYY-MM' });
    }
    const latest = await CostEntry.findOne().sort({ month: -1 });
    const month = req.query.month || latest?.month || new Date().toISOString().slice(0, 7);
    const prior = previousMonths(month);
    const services = await Service.find().sort({ createdAt: -1 });
    const entries = await CostEntry.find({ month: { $in: [...prior, month] } });

    const results = services.map((service) => {
      const own = entries.filter((e) => e.serviceId.equals(service._id));
      const current = own.find((e) => e.month === month);
      const previous = prior.map((p) => own.find((e) => e.month === p)).filter(Boolean);
      return {
        service,
        amount: current?.amount ?? 0,
        monthlyBudget: service.monthlyBudget,
        ...computeFlags(current || { amount: 0 }, previous, service),
      };
    });

    res.json({
      month,
      totalSpend: results.reduce((s, r) => s + r.amount, 0),
      totalBudget: results.reduce((s, r) => s + r.monthlyBudget, 0),
      services: results,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;