// Optional local diagnostic. Measures CPU submission time including canvas readback.
// Run with the same Chromium configuration before/after changes for comparison.
const fs = require('node:fs');
const { launch, game, capture } = require('./support.cjs');
(async () => {
  const b = await launch();
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    p.on('pageerror', console.error);
    await p.evaluate(() => (window.requestAnimationFrame = () => 0));
    const start = Date.now();
    await p.setContent(fs.readFileSync(process.env.GAME || game, 'utf8'));
    console.log('Initialisation', Date.now() - start, 'ms');
    const results = await p.evaluate(() => {
      muted = true;
      let ms = 1000;
      function sample(name, render) {
        const times = [];
        for (let i = 0; i < 80; i++) {
          ms += 16.666;
          const t = performance.now();
          render(ms / 1000);
          (mode === 'home' ? sky : g).getImageData(0, 0, 1, 1);
          if (i > 14) times.push(performance.now() - t);
        }
        const a = times.sort((a, b) => a - b);
        return [name, Math.round(a[32] * 10) / 10, Math.round(a[61] * 10) / 10];
      }
      const out = [sample('home', (t) => frame(t * 1000))];
      enter(11);
      out.push(sample('idle 16', paint));
      path = level.hint;
      run();
      elapsed = result.last * 0.73;
      out.push(sample('live', paint));
      startLab();
      world = newSea(45, () => {});
      freeze = true;
      for (let i = 0; i < 55; i++) {
        const u = i % 11,
          v = Math.floor(i / 11);
        hatch(world, 40 + u * 100, 60 + v * 110, encode(dives[i % 12].hint), i % 5);
      }
      out.push(sample('55 swimmers', (t) => paintLab(t, 0)));
      return out;
    });
    console.table(results.map(([scene, median, p95]) => ({ scene, median_ms: median, p95_ms: p95 })));
  } finally {
    await b.close();
  }
})();
