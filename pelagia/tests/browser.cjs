const { launch, game, capture } = require('./support.cjs');
const fs = require('fs'),
  assert = require('node:assert');
(async () => {
  let b = await launch();
  try {
    let p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    let errors = [];
    p.on('pageerror', (e) => {
      errors.push(e);
      console.log(e);
    });
    await p.route('http://localhost/**', (r) =>
      r.fulfill({ contentType: 'text/html', body: fs.readFileSync(game) })
    );
    await p.goto('http://localhost/');
    let snap = async (n) => {
      if (process.env.PELAGIA_SHOTS) await p.waitForTimeout(115);
      await capture(p, n, 94);
    };
    let click = (id) => p.click('#' + id, { timeout: 5000 });
    let drag = async (route) => {
      const rect = await p.locator('#field').boundingBox();
      for (let [i, [x, y]] of route.entries()) {
        await p.mouse.move(rect.x + (x * rect.width) / 1100, rect.y + (y * rect.height) / 580, {
          steps: i ? 5 : 1,
        });
        if (!i) await p.mouse.down();
      }
      await p.mouse.up();
    };
    await snap('main2');
    await click('primordial');
    await snap('rules');
    await click('understood');
    await drag([
      [150, 280],
      [630, 245],
    ]);
    await drag([
      [250, 190],
      [200, 450],
    ]);
    await p.evaluate(() => {
      for (let i = 0; i < 850; i++) evolve(world);
      flashes = [];
      freeze = true;
    });
    await snap('lab');
    await click('family');
    await snap('family');
    await click('keep');
    await click('continue');
    await p.evaluate(() => {
      world.ticks = period / STEP - 1;
      freeze = false;
    });
    await p.waitForSelector('#retry');
    await click('retry');
    await click('bank');
    await p.click('#seedlist button');
    await click('field');
    assert(await p.evaluate(() => world.draws === 1));
    await click('home');
    await click('studio');
    await snap('studio');
    await click('save');
    let value = await p.inputValue('#code');
    await click('close');
    await click('catalog');
    await click('load');
    await p.fill('#code', value);
    await click('transfer');
    await click('test');
    await drag([
      [190, 290],
      [420, 290],
    ]);
    assert(await p.evaluate(() => result.win));
    await p.evaluate(() => (elapsed = result.end + 0.45));
    await click('plant');
    await click('understood');
    await click('field');
    assert(await p.evaluate(() => world.draws === 1));
    await click('home');
    await click('begin');
    for (let i = 0; i < 36; i++) {
      if (!(i % 4)) {
        assert(await p.locator('#toWater').isVisible(), 'missing story ' + i);
        await click('quiz');
        const answer = await p.evaluate(() => reefs[Math.floor(index / 4)].correct);
        await p.click('[data-answer="' + answer + '"]');
        assert.match(await p.textContent('#feedback'), /Richtig/);
        await click('toWater');
      }
      let route = await p.evaluate(() =>
        level.hint.map(([x, y]) => [x + level.nodes[0][0], y + level.nodes[0][1]])
      );
      await drag(route);
      assert(await p.evaluate(() => result?.win), 'failed ' + i);
      if (i === 1) {
        await p.waitForTimeout(1400);
        await snap('live');
      }
      if (i > 0) await p.evaluate(() => (elapsed = result.end + 0.45));
      await p.waitForFunction(() => mode === 'done');
      assert(await p.locator('#next').isVisible(), 'missing result ' + i);
      assert(
        await p.evaluate(() => fastest(index)?.cs > 0 && lastResult?.medal > 0),
        'missing time ' + i
      );
      if (i === 0) await snap('win');
      await click('next');
    }
    await snap('summary');
    await click('again');
    await snap('archive');
    await p.reload();
    assert.equal(await p.evaluate(() => Object.keys(best).length), 36);
    assert.deepEqual(
      await p.evaluate(() => [
        Object.keys(logbook.times).length,
        logbook.quiz.length,
        logbook.seen.length,
      ]),
      [36, 9, 9]
    );
    console.log('Campaign, scores, nine quizzes and persistence OK');
    for (let [width, height] of [
      [320, 568],
      [390, 844],
      [768, 1024],
      [568, 320],
      [844, 390],
      [932, 430],
      [1180, 820],
      [1152, 864],
      [1024, 768],
      [1280, 800],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width, height });
      for (let state of ['home()', 'enter(1)', 'studio()', 'startLab()']) {
        await p.evaluate(state);
        if (width === 568 || width === 390 || width === 844) await snap('z' + width + state.slice(0, 4));
        let issues = await p.evaluate(() => {
          let buttons = [...document.querySelectorAll('button')].filter((e) => e.offsetWidth > 0);
          return buttons
            .filter((e) => {
              let r = e.getBoundingClientRect();
              return (
                r.left < 0 ||
                r.top < 0 ||
                r.bottom > innerHeight + 1 ||
                r.right > innerWidth + 1 ||
                !e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
              );
            })
            .map((e) => e.id || e.textContent);
        });
        assert.deepEqual(issues, [], width + '×' + height + ' ' + state + ' ' + issues.join(', '));
      }
    }
    assert(!errors.length);
  } finally {
    await b.close();
  }
})();
