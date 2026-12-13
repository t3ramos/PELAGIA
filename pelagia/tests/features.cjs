const fs = require('node:fs'),
  assert = require('node:assert/strict');
const { launch, game, capture } = require('./support.cjs');
const body = fs.readFileSync(game);
(async () => {
  const b = await launch();
  let errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e);
    });
    p.setDefaultTimeout(4800);
    await p.route('**/*', (r) => {
      if (r.request().url() !== 'http://localhost/') {
        errors.push(r.request().url());
        return r.abort();
      }
      return r.fulfill({ contentType: 'text/html', body });
    });
    const click = (id) => p.click('#' + id);
    const title = async (n) => capture(p, 'feature-' + n, 94);
    await p.goto('http://localhost/');
    await p.evaluate(() => {
      localStorage.pelagia = JSON.stringify({
        0: { path: dives[0].hint, len: 1 },
        2: { path: [] },
        99: { len: 0 },
      });
      localStorage.reef = 'this is not json';
      localStorage.pelagiaSeed = JSON.stringify(['bad seed']);
      localStorage.pelagiaOptions = JSON.stringify({ effects: 130, muted: true });
      localStorage.pelagiaLog = '{"times":{"2":[{"path":[]}]}}';
    });
    await p.reload();
    assert.deepEqual(
      await p.evaluate(() => [Object.keys(best), best[0].len, draft, kept, muted, options.effects]),
      [['0'], 201, null, null, true, 75]
    );
    const times = await p.evaluate(() => {
      const results = [];
      let ms = 1000;
      Object.defineProperty(performance, 'now', { value: () => ms, configurable: true });
      enter(0);
      ms += 40000;
      results.push(readTime());
      startStroke(false);
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
      ms += 120000;
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
      ms += 580;
      appendPoint([45, 0]);
      run();
      ms += 9000;
      results.push(readTime());
      finish();
      ms += 70;
      help();
      ms += 3500;
      results.push(readTime());
      modal.close();
      resumeTime();
      ms += 200;
      beginPlayback(0.5);
      ms += 3000;
      scrub(result.end / 2);
      results.push(readTime());
      ms += 2000;
      finish();
      ms += 50;
      prepare();
      startStroke(false);
      ms += 100;
      appendPoint([200, -20]);
      run();
      finish();
      results.push(lastResult.entry.cs, lastResult.entry.tries, lastResult.medal);
      modal.close();
      beginPlayback(0.5);
      finish();
      results.push(logbook.times[0].length);
      for (const time of [301, 300, 101, 99, 68, 256, 302]) {
        prepare();
        startStroke(false);
        ms += time * 10;
        appendPoint([200, -20]);
        run();
        finish();
        results.push(lastResult.medal);
        modal.close();
      }
      delete performance.now;
      showResult();
      return [results, logbook.times[0].map((e) => e.cs)];
    });
    assert.deepEqual(times, [
      [0, 58, 65, 85, 100, 2, 3, 1, 1, 2, 2, 3, 3, 2, 1],
      [68, 99, 100, 101, 256],
    ]);
    await click('scoresLink');
    await title('podium');
    await p.click('[data-pos="0"]');
    await click('hold');
    assert(await p.evaluate(() => replayState.paused));
    await click('rate');
    assert.equal(await p.textContent('#rate'), '1×');
    await p.evaluate(() => {
      $('seek').value = 650;
      $('seek').dispatchEvent(new Event('input'));
      inspectNode(3);
    });
    assert.deepEqual(
      await p.evaluate(() => [
        replayState.focus,
        replayState.chain.size,
        elapsed === result.runs[3].time,
      ]),
      [3, 4, true]
    );
    await title('inspect');
    await click('skip');
    assert.deepEqual(await p.evaluate(() => [modal.open, logbook.times[0].length]), [false, 5]);
    await click('home');
    await click('collection');
    await p.click('[data-look=form][data-value="1"]');
    await p.click('[data-look=tint][data-value="1"]');
    await p.click('[data-look=form][data-value="4"]');
    assert(await p.textContent('#lookNote'));
    await title('wear');
    await click('dressed');
    await p.reload();
    assert.deepEqual(await p.evaluate(() => [playerForm, logbook.tint]), [1, 1]);
    await title('surface');
    await click('settings');
    await title('settings');
    await p.check('#opt-points');
    await p.check('#opt-contrast');
    await p.check('#opt-ghost');
    await click('prefsDone');
    await p.evaluate(() => sail(1));
    await click('toWater');
    const xy = async (x, y) =>
      p.evaluate(
        ([x, y]) => {
          const r = canvas.getBoundingClientRect(),
            [a, b] = screenPoint([x, y]);
          return [
            r.left + (a / (vertical ? H : W)) * r.width,
            r.top + (b / (vertical ? W : H)) * r.height,
          ];
        },
        [x, y]
      );
    const tap = async (x, y) => p.mouse.click(...(await xy(x, y)));
    await tap(450, 450);
    await tap(430, 330);
    await click('backPoint');
    assert.equal(await p.evaluate(() => path.length), 2);
    await tap(450, 305);
    await title('plan');
    await click('swim');
    await click('skip');
    assert.equal(await p.evaluate(() => result.win), true);
    await click('next');
    await click('settings');
    await p.uncheck('#opt-points');
    await p.uncheck('#opt-contrast');
    await click('prefsDone');
    await p.evaluate(() => enter(0));
    await p.focus('#field');
    for (let i = 0; i < 20; i++) await p.keyboard.press('ArrowRight');
    await p.keyboard.press('Space');
    await p.keyboard.press('Enter');
    assert(await p.evaluate(() => !!result?.win));
    await click('skip');
    if (await p.evaluate(() => modal.open)) await click('close');
    await click('home');
    await click('studio');
    const draft0 = await p.evaluate(() => JSON.stringify(draft));
    await p.mouse.move(...(await xy(420, 290)));
    await p.mouse.down();
    await p.mouse.move(...(await xy(510, 170)), { steps: 6 });
    await p.mouse.up();
    assert.deepEqual(await p.evaluate(() => draft.nodes[1]), [510, 170, 1]);
    await click('undo');
    assert.equal(await p.evaluate(() => JSON.stringify(draft)), draft0);
    await click('redo');
    await p.click('[data-tool="6"]');
    await tap(250, 475);
    await click('save');
    assert((await p.inputValue('#code')).startsWith('PEL2-'));
    const code = await p.inputValue('#code');
    await click('close');
    await click('undo');
    await click('catalog');
    await click('load');
    await p.fill('#code', 'PEL2-aa');
    await click('transfer');
    assert.match(await p.textContent('#feedback'), /Ungültig/);
    await p.fill('#code', code);
    await click('transfer');
    assert.equal(await p.evaluate(() => level.nodes.at(-1)[2]), 6);
    await click('undo');
    assert.equal(await p.evaluate(() => level.nodes.length), 4);
    await click('home');
    await click('help');
    await p.click('[data-help=species]');
    await p.click('[data-type="6"]');
    await title('rules');
    await click('gotIt');
    await p.evaluate(() => {
      startLab();
      world = newSea(45, () => {});
      for (let i = 0; i < 5400; i++) {
        if (i % 850 === 0)
          seedLife(world, [
            [120, 290],
            [350, 245],
            [395, 310],
          ]);
        evolve(world);
      }
      trackHybrid();
      freeze = true;
      family(world.lastMix);
    });
    assert(await p.evaluate(() => highTide >= GOAL && unlocked('form', 5) && unlocked('tint', 5)));
    await title('cross');
    await click('keep');
    await click('continue');
    await click('home');
    await click('settings');
    await click('manage');
    const saved = p.waitForEvent('download');
    await click('backup');
    const file = await saved;
    const data = Buffer.from(await fs.promises.readFile(await file.path()));
    assert.equal(JSON.parse(data).logbook.times[0].length, 5);
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await click('settings');
    await click('manage');
    const submit = (buffer) =>
      p.setInputFiles('#saveFile', { name: 'backup.json', mimeType: 'application/json', buffer });
    const bad = JSON.parse(data);
    bad.logbook.times[0][0].cs = 0;
    await submit(Buffer.from(JSON.stringify(bad)));
    await p.waitForSelector('#fileStatus:not(:empty)');
    assert.equal(await p.evaluate(() => Object.keys(best).length), 0);
    await submit(data);
    await click('combine');
    await click('fileOk');
    await p.reload();
    assert.deepEqual(
      await p.evaluate(() => [
        Object.keys(best).length,
        logbook.times[0].length,
        highTide,
        playerForm,
        !!kept,
        draft.nodes[1][0],
      ]),
      [2, 5, 10, 1, true, 510]
    );
    assert.deepEqual(errors, []);
    console.log(
      'Legacy saves, all medal boundaries, clocks, top five, inspection, appearance, point input, keyboard, editor, crossings and backup OK'
    );
  } finally {
    await b.close();
  }
})();
