const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const { dives } = require('./simulation.cjs');
const read = (f) => fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8');
const reefs = JSON.parse(read('reefs.json'));
assert.equal(reefs.length, 9);
assert.equal(reefs.length * 4, dives.length);
assert.equal(new Set(reefs.map((x) => x.name)).size, reefs.length);
let sourceCount = 0;
for (const r of reefs) {
  assert.ok(r.name && r.place && r.fact && r.question);
  assert.ok(r.story.length >= 2 && r.sources.length > 0);
  assert.equal(new Set(r.answers).size, 3);
  assert.ok(Number.isInteger(r.correct) && r.correct >= 0 && r.correct < 3);
  for (const [label, url] of r.sources) {
    assert.ok(label);
    const target = new URL(url);
    assert.equal(target.protocol, 'https:');
    assert.equal(target.username + target.password, '');
    sourceCount++;
  }
}
const html = read('../PELAGIA.html');
const styles = html.match(/<style>([\s\S]*?)<\/style>/)[1];
assert.ok(
  !/<(?:script|link|img|iframe|audio|video)\b[^>]*\b(?:href|src)\s*=/i.test(html),
  'Unexpected resource tag'
);
for (const [, url] of styles.matchAll(/url\(\s*["']?([^)"']+)/gi))
  assert.ok(url.startsWith('data:image/'), 'External CSS asset');
assert.equal((html.match(/data:image\/webp;base64,/g) || []).length, 3);
assert.equal((html.match(/data:image\/jpeg;base64,/g) || []).length, 1);
assert.ok(html.includes('const reefs=' + JSON.stringify(reefs) + ';'));
assert.ok(!html.includes('/*STYLE*/') && !html.includes('/*CODE*/'));
console.log('9 habitat stories, ' + sourceCount + ' sources and 4 embedded image assets verified.');
