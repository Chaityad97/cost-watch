const { detectSpike, detectOverBudget, detectMissingOwner, computeFlags } = require('../services/detection');

// spike: needs 3 previous months; returns { spike, currentAmount, average }
test('detectSpike flags when current > avg × 1.3 with 3 prior months', () => {
  const result = detectSpike(26001, [20000, 20000, 20000]);
  expect(result.spike).toBe(true);
  expect(result.average).toBe(20000);
});

test('detectSpike does not flag when current ≤ avg × 1.3', () => {
  const result = detectSpike(26000, [20000, 20000, 20000]);
  expect(result.spike).toBe(false);
});

test('detectSpike returns no spike when fewer than 3 prior months', () => {
  const result = detectSpike(50000, [10000]);
  expect(result.spike).toBe(false);
  expect(result.reason).toBe('insufficient_data');
});

test('detectSpike returns no spike with exactly 2 prior months', () => {
  const result = detectSpike(50000, [10000, 10000]);
  expect(result.spike).toBe(false);
  expect(result.reason).toBe('insufficient_data');
});

// over budget
test('detectOverBudget returns true when amount > monthlyBudget', () => {
  expect(detectOverBudget(1500, 1000)).toBe(true);
});

test('detectOverBudget returns false when amount ≤ monthlyBudget', () => {
  expect(detectOverBudget(1000, 1000)).toBe(false);
  expect(detectOverBudget(500, 1000)).toBe(false);
});

// missing owner
test('detectMissingOwner returns true when team is empty string', () => {
  expect(detectMissingOwner('')).toBe(true);
});

test('detectMissingOwner returns true when team is null', () => {
  expect(detectMissingOwner(null)).toBe(true);
});

test('detectMissingOwner returns true when team is whitespace', () => {
  expect(detectMissingOwner('   ')).toBe(true);
});

test('detectMissingOwner returns false when team has value', () => {
  expect(detectMissingOwner('Engineering')).toBe(false);
});

// computeFlags combines all three
test('computeFlags returns spike, overBudget, missingOwner', () => {
  const entry = { amount: 26001 };
  const service = { monthlyBudget: 2000, team: 'Engineering' };
  const previousEntries = [{ amount: 20000 }, { amount: 20000 }, { amount: 20000 }];
  const flags = computeFlags(entry, previousEntries, service);
  expect(flags.spike).toBe(true);
  expect(flags.overBudget).toBe(true);
  expect(flags.missingOwner).toBe(false);
});