const assert = require('node:assert/strict');
const { dives, lengthOf, simulate } = require('./tests/simulation.cjs');
assert.equal(dives.length, 36);
let total = 0;
for (const [i, d] of dives.entries()) {
  const result = simulate(d, d.hint);
  const len = lengthOf(d.hint);
  assert.ok(result.win, 'Unsolved: ' + d.name);
  assert.ok(len <= d.limit, 'Gesture too long: ' + d.name);
  total += result.count;
  if (process.env.VERBOSE)
    console.log(
      i + 1,
      d.name,
      Math.round(len) + ' / ' + d.limit,
      result.runs.map((v) => v.parent).join(' ')
    );
}
console.log(
  dives.length + ' playable dives, ' + total + ' jellyfish. All sample solutions fit their budgets.'
);
