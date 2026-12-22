const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    provider: { type: String, required: true },
    team: { type: String, default: '' },
    monthlyBudget: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

// Case-insensitive uniqueness on service name, keeping original casing.
serviceSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } }
);

module.exports = mongoose.model('Service', serviceSchema);