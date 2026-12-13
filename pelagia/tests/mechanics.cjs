const assert = require('node:assert/strict');
const {
  W,
  H,
  dives,
  inherit,
  pointAt,
  hit,
  simulate,
  findMiss,
  clipRoute,
  lengthOf,
  newSea,
  hatch,
  child,
} = require('./simulation.cjs');
const close = (value, expected) =>
  assert.ok(Math.abs(value - expected) < 1e-6, value + ' != ' + expected);
const testPath = [
  [0, 0],
  [180, 0],
  [180, 140],
];
assert.deepEqual(
  inherit(inherit(testPath, 6), 6),
  testPath,
  'a second return restores the original line'
);
assert.deepEqual(inherit(inherit(testPath, 5), 2), testPath, 'opposite quarter turns cancel');
assert.deepEqual(inherit(inherit(testPath, 4), 4), testPath);
assert.deepEqual(inherit(testPath, 6), [
  [0, 0],
  [0, -140],
  [-180, -140],
]);
assert.deepEqual(pointAt(testPath, 230), [180, 50]);
assert.deepEqual(pointAt(testPath, 800), [180, 140]);
assert.equal(
  hit(
    [
      [0, 0],
      [0, 0],
      [209, 0],
    ],
    [104, 36],
    36
  ),
  104
);
assert.equal(
  hit(
    [
      [0, 0],
      [209, 0],
    ],
    [104, 37],
    36
  ),
  Infinity
);
const testDive = {
  nodes: [
    [50, 195],
    [175, 195],
    [426, 195],
  ],
  rocks: [[307, 195, 36]],
};
const halted = simulate(testDive, [
  [0, 0],
  [402, 0],
]);
assert.equal(halted.count, 2);
assert.equal(findMiss(testDive, halted).blocked, 'rock');
assert.equal(halted.runs[1].full.at(-1)[0], 577, 'child keeps whole gesture after parent hits a rock');
assert.deepEqual(halted.runs[0].route.at(-1), [262, 195]);
assert.deepEqual(
  clipRoute(
    [
      [0, 0],
      [400, 400],
    ],
    [985, 480]
  ).route.at(-1),
  [1085, 580]
);
const single = simulate(
  {
    nodes: [
      [50, 190],
      [210, 190, 3],
    ],
  },
  [
    [0, 0],
    [200, 0],
    [0, 0],
    [200, 0],
  ]
);
assert.equal(single.win, false);
assert.equal(single.first[1].parent, 0);
const both = simulate(
  {
    nodes: [
      [50, 190],
      [210, 190, 3],
      [130, 190],
    ],
  },
  [
    [0, 0],
    [200, 0],
  ]
);
assert.ok(both.win);
assert.notEqual(both.runs[1].parent, both.first[1].parent);
let count = 0;
assert.equal(dives.length, 36);
assert.equal(new Set(dives.map((d) => d.name)).size, 36);
for (const [i, d] of dives.entries()) {
  const r = simulate(d, d.hint);
  assert.equal(r.count, d.nodes.length, 'dive ' + (i + 1));
  assert.ok(r.win);
  assert.ok(lengthOf(d.hint) <= d.limit);
  assert.ok(findMiss(d, r) === null);
  for (const [id, v] of r.runs.entries()) {
    if (id) assert.ok(v.time > r.runs[v.parent].time);
    if (d.nodes[id][2] === 3) {
      assert.notEqual(v.parent, r.first[id].parent);
      assert.ok(v.time >= r.first[id].time);
    }
    for (const [x, y] of v.route) assert.ok(x >= -1e-6 && x <= W + 1e-6 && y >= -1e-6 && y <= H + 1e-6);
    close(v.length, lengthOf(v.route));
    count++;
  }
}
const o = newSea(7),
  a = hatch(o, 100, 100, Array(40).fill(0), 0),
  b = hatch(o, 110, 110, Array(40).fill(Math.PI), 1);
a.mate = b;
child(o, a);
assert.ok(o.hybrid);
assert.equal(o.hybrid.gen, 2);
assert.ok(o.hybrid.split >= 13 && o.hybrid.split <= 26);
assert.equal(o.hybrid.parent, a.entry);
assert.equal(o.hybrid.mate.id, b.id);
o.hybrid.genes.forEach((v, i) => assert.equal(Math.cos(v) > 0, i < o.hybrid.split));
console.log(
  'Verified ' + count + ' gesture inheritances, geometry, two-parent contacts and recombination'
);
