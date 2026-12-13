const { launch, game, capture } = require('./support.cjs');
const fs = require('fs'),
  assert = require('node:assert');
(async () => {
  let b = await launch();
  try {
    const p = await b.newPage({
      isMobile: true,
      hasTouch: true,
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    });
    p.setDefaultTimeout(5000);
    let errors = [];
    p.on('pageerror', (e) => {
      errors.push(e);
      console.log(e);
    });
    await p.setContent(fs.readFileSync(game, 'utf8'));
    await p.tap('#begin');
    const dev = await p.context().newCDPSession(p);
    async function drag(points) {
      let r = await p.locator('#field').boundingBox();
      if (r.height > r.width)
        points = points.map(([x, y]) => [((580 - y) * 1100) / 580, (x * 580) / 1100]);
      for (let [i, [x, y]] of points.entries()) {
        await dev.send('Input.dispatchTouchEvent', {
          type: i ? 'touchMove' : 'touchStart',
          touchPoints: [{ x: r.x + (x / 1100) * r.width, y: r.y + (y / 580) * r.height }],
        });
      }
      await dev.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    for (let i = 0; i < 36; i++) {
      if (!(i % 4)) await p.tap('#toWater');
      if (i === 6 || i === 30) await p.setViewportSize({ width: 844, height: 390 });
      if (i === 18) await p.setViewportSize({ width: 390, height: 844 });
      let path = await p.evaluate(() =>
        level.hint.map(([x, y]) => [x + level.nodes[0][0], y + level.nodes[0][1]])
      );
      await drag(path);
      await p.waitForTimeout(100);
      assert(await p.evaluate(() => result?.win), 'Touch failed level ' + (i + 1));
      await p.evaluate(() => (elapsed = result.end + 0.45));
      await p.waitForFunction(() => mode === 'done');
      await p.waitForTimeout(220);
      assert(await p.evaluate(() => fastest(index)?.cs > 0), 'missing record ' + i);
      await p.tap('#next');
      await p.waitForFunction((old) => index !== old || modal.open, i, { timeout: 1600 });
    }
    await p.tap('#release');
    await p.tap('#understood');
    assert(await p.evaluate(() => world.draws === 36));
    await p.tap('#bank');
    await capture(p, 'seeds');
    await p.tap('#free');
    await drag([
      [350, 140],
      [510, 200],
      [550, 280],
      [421, 315],
    ]);
    assert(await p.evaluate(() => world.draws === 37));
    assert(!errors.length);
    console.log('Touch OK, 36 dives, all seeds, Urmeer');
  } finally {
    await b.close();
  }
})();
