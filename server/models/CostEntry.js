const mongoose = require('mongoose');

const costEntrySchema = new mongoose.Schema(
  {
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },
    month: { type: String, required: true, match: /^\d{4}-(0[1-9]|1[0-2])$/ },
    amount: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

// Prevent duplicate monthly entries per service.
costEntrySchema.index({ serviceId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('CostEntry', costEntrySchema);