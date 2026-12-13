const assert = require('node:assert/strict');
const { dives, cut, randomStream, simulate, simplifyGesture, lengthOf } = require('./simulation.cjs');
const random = randomStream(72);
const noise = () => random() * 2 - 1;
const radii = [5, 10, 15, 20];
const samples = 200;
const minima = [100, 100, 97, 80];
const totals = [0, 0, 0, 0];
for (const [n, d] of dives.entries()) {
  const rates = radii.map((w, index) => {
    let wins = 0;
    for (let i = 0; i < samples; i++) {
      const route = d.hint.map((p, j) => (j ? p.map((x) => x + noise() * w) : p));
      if (simulate(d, cut(route, d.limit)).win) wins++;
    }
    totals[index] += wins;
    const rate = (100 * wins) / samples;
    assert.ok(rate >= minima[index], d.name + ' falls to ' + rate + '% with jitter ±' + w);
    return rate;
  });
  // Fine hand tremors must not use up an entire stroke on the way to a corner.
  const line = [d.hint[0]];
  for (let j = 1; j < d.hint.length; j++) {
    const a = d.hint[j - 1],
      b = d.hint[j];
    for (let k = 1; k <= 32; k++) {
      line.push(
        b.map((v, i) => a[i] + ((v - a[i]) * k) / 32 + (k < 32 ? 1.7 * Math.sin(k * 21 + i) : 0))
      );
    }
  }
  const smoothed = simplifyGesture(line, 4);
  assert.ok(lengthOf(smoothed) <= d.limit, d.name + ' after smoothing');
  assert.ok(simulate(d, smoothed).win, d.name + ' smoothed route lost an essential corner');
  if (process.env.VERBOSE) console.log(n + 1, rates);
}
console.log(
  samples * radii.length * dives.length +
    ' variations with jitter, ' +
    totals.reduce((a, b) => a + b) +
    ' solved. All 36 smoothed gestures OK.'
);
