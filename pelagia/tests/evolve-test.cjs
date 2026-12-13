const assert = require('node:assert/strict');
const {
  W,
  H,
  period,
  STEP,
  GENES,
  GOAL,
  newSea,
  seedLife,
  evolve,
  encode,
  express,
} = require('./simulation.cjs');
const route = [
  [120, 290],
  [350, 245],
  [395, 310],
];
const genes = encode(route);
assert.equal(genes.length, GENES);
assert.equal(express(genes).length, GENES + 1);
const play = (j) => {
  const o = newSea(42 + j);
  for (let i = 0; i < period / STEP; i++) {
    if (i === 0 || (j > 2 && i % 850 === 0)) seedLife(o, route);
    evolve(o);
    assert.ok(o.ink >= 0 && o.ink <= 3);
    assert.ok(o.animals.length <= 55 && o.food.length <= 95);
    if (i % 300 === 0)
      for (const a of o.animals) {
        assert.ok(a.x >= 0 && a.x < W && a.y >= 0 && a.y < H);
        assert.ok(a.genes.length === GENES && a.genes.every(Number.isFinite));
        assert.ok(a.trail.length <= 81);
      }
  }
  assert.ok(Math.abs(o.time - period) < 1e-8);
  assert.ok(o.offspring > 0);
  assert.equal(o.history.length, period);
  if (j <= 2) {
    assert.equal(o.mixes, 0, 'A single colour must never self-cross');
    assert.equal(o.hybrid, undefined);
  } else {
    assert.ok(o.mixes > 0 && o.hybrid?.gen >= GOAL, 'Seed ' + (42 + j) + ' should reach the goal');
    assert.ok(o.lastMix.mate.id !== o.lastMix.parent.id);
    assert.ok(o.hybrid.gen <= o.record.gen);
  }
  return [o.peak, o.offspring, o.mixes, o.record.gen, o.hybrid?.gen || 0, o.animals.length];
};
for (let j = 0; j < 12; j++) {
  const stats = play(j);
  if (j === 3)
    assert.deepEqual(play(j), stats, 'Identical seeds and gestures must reproduce the result');
  if (process.env.VERBOSE) console.log('Seed', j + 42, stats);
}
console.log('12 Urmeer scenarios verified, including 9 mixed lines and deterministic replay.');
