// Pure detection functions — no side effects, no I/O

// Spike: current month's amount > 1.3 × average of previous 3 months.
// Only flagged when all three previous months exist.
function detectSpike(currentAmount, previousAmounts) {
  if (!Array.isArray(previousAmounts) || previousAmounts.length < 3) {
    return { spike: false, currentAmount, average: null, reason: 'insufficient_data' };
  }
  const average = previousAmounts.reduce((sum, a) => sum + a, 0) / previousAmounts.length;
  const spike = currentAmount > average * 1.3;
  return { spike, currentAmount, average };
}

// Over budget: amount exceeds the service's monthly budget.
function detectOverBudget(amount, monthlyBudget) {
  return amount > monthlyBudget;
}

// Missing owner: team is empty, null, or whitespace only.
function detectMissingOwner(team) {
  return !team || String(team).trim() === '';
}

// Combine all flags for a cost entry given its service and previous entries.
function computeFlags(entry, previousEntries, service) {
  const spike = detectSpike(entry.amount, previousEntries.map((e) => e.amount)).spike;
  const overBudget = detectOverBudget(entry.amount, service.monthlyBudget);
  const missingOwner = detectMissingOwner(service.team);
  return { spike, overBudget, missingOwner };
}

module.exports = {
  detectSpike,
  detectOverBudget,
  detectMissingOwner,
  computeFlags,
};